import fetch from "node-fetch";
import readline from "readline";

// =======================
// Tipos
// =======================
interface GeoResult {
  latitude: number;
  longitude: number;
  name: string;
  country: string;
}

interface GeoResponse {
  results?: GeoResult[];
}

interface WeatherData {
  current_weather?: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
}

// =======================
// 🆕 CACHE (ADICIONADO)
// =======================
interface CacheEntry {
  data: any;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hora

function getFromCache(city: string) {
  const entry = cache.get(city.toLowerCase());

  if (!entry) return null;

  const isExpired = Date.now() - entry.timestamp > CACHE_TTL;

  if (isExpired) {
    cache.delete(city.toLowerCase());
    return null;
  }

  return entry.data;
}

function saveToCache(city: string, data: any) {
  cache.set(city.toLowerCase(), {
    data,
    timestamp: Date.now()
  });
}

// =======================
// Mapeamento clima
// =======================
const weatherDescriptions: Record<number, string> = {
  0: "Céu limpo",
  1: "Principalmente limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Nevoeiro com geada",
  51: "Garoa leve",
  61: "Chuva leve",
  63: "Chuva moderada",
  65: "Chuva forte",
  71: "Neve leve",
  80: "Pancadas de chuva",
  95: "Tempestade"
};

// =======================
// 🔧 HTTP Helper (MODIFICADO)
// =======================
async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();

  // 🔴 ALTERADO: timeout de 5s → 10s
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json() as T;

  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Timeout na requisição.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// =======================
// 🔁 RETRY (ADICIONADO)
// =======================
async function fetchWithRetry<T>(url: string, retries = 2): Promise<T> {
  try {
    return await fetchJson<T>(url);
  } catch (err) {
    if (retries > 0) {
      return fetchWithRetry<T>(url, retries - 1);
    }
    throw err;
  }
}

// =======================
// Função principal
// =======================
async function getWeatherByCity(city: string) {
  try {
    if (!city || city.trim() === "") {
      throw new Error("Nome da cidade é obrigatório.");
    }

    city = city.trim();

    // 🆕 CACHE CHECK
    const cached = getFromCache(city);
    if (cached) {
      return { ...cached, cached: true };
    }

    // GEO
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    // 🔴 ALTERADO: usando retry
    const geoData = await fetchWithRetry<GeoResponse>(geoUrl);

    if (!geoData.results?.length) {
      throw new Error(`Cidade "${city}" não encontrada.`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // WEATHER
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

    // 🔴 ALTERADO: usando retry
    const weatherData = await fetchWithRetry<WeatherData>(weatherUrl);

    if (!weatherData.current_weather) {
      throw new Error("Dados de clima indisponíveis.");
    }

    const weather = weatherData.current_weather;

    const result = {
      city: `${name}, ${country}`,
      temperature: weather.temperature,
      windspeed: weather.windspeed,
      description:
        weatherDescriptions[weather.weathercode] || "Condição desconhecida"
    };

    // 🆕 SALVAR NO CACHE
    saveToCache(city, result);

    return result;

  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Erro desconhecido"
    };
  }
}

// =======================
// 🆕 CONTROLE DE CONCORRÊNCIA (ADICIONADO)
// =======================
async function processWithLimit(cities: string[], limit = 3) {
  const results = [];
  const executing: Promise<any>[] = [];

  for (const city of cities) {
    const p = getWeatherByCity(city).then(res => {
      executing.splice(executing.indexOf(p), 1);
      return res;
    });

    results.push(p);
    executing.push(p);

    if (executing.length >= limit) {
      await Promise.race(executing);
    }
  }

  return Promise.all(results);
}

// =======================
// CLI
// =======================
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 🔴 ALTERADO: múltiplas cidades + concorrência controlada
rl.question("Digite cidades separadas por vírgula: ", async (input) => {
  const cities = [...new Set(
    input.split(",").map(c => c.trim()).filter(Boolean)
  )];

  // 🔴 ALTERADO: substitui Promise.all
  const results = await processWithLimit(cities, 3);

  console.log("\nResultados:");

  results.forEach((res, index) => {
    console.log(`\n${cities[index]}:`);

    if ('cached' in res) {
      console.log("(dados do cache)");
    }

    console.log(res);
  });

  rl.close();
});