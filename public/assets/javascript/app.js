const weatherDescriptions = {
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

async function getWeather(city) {
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`Cidade "${city}" não encontrada.`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    const weather = weatherData.current_weather;

    return {
      city: `${name}, ${country}`,
      temperature: weather.temperature,
      windspeed: weather.windspeed,
      description: weatherDescriptions[weather.weathercode] || "Desconhecido"
    };

  } catch (error) {
    return { error: true, message: error.message };
  }
}

async function buscarClima() {
  const input = document.getElementById("citiesInput").value;
  const resultsDiv = document.getElementById("results");

  resultsDiv.innerHTML = "Carregando...";

  const cities = input.split(",").map(c => c.trim()).filter(Boolean);

  const results = await Promise.all(cities.map(c => getWeather(c)));

  resultsDiv.innerHTML = "";

  results.forEach((res) => {
    const div = document.createElement("div");
    div.classList.add("card");

    if (res.error) {
      div.innerHTML = `<p class="error">${res.message}</p>`;
    } else {
      div.innerHTML = `
        <strong>${res.city}</strong><br>
        🌡️ ${res.temperature}°C<br>
        💨 ${res.windspeed} km/h<br>
        ☁️ ${res.description}
      `;
    }

    resultsDiv.appendChild(div);
  });
}

async function getForecast5Days(city) {
  try {
    // 1. Buscar coordenadas
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`Cidade "${city}" não encontrada.`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // 2. Buscar previsão diária (5 dias)
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;
    
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();

    if (!weatherData.daily) {
      throw new Error("Dados de previsão indisponíveis.");
    }

    const days = weatherData.daily.time;
    const maxTemps = weatherData.daily.temperature_2m_max;
    const minTemps = weatherData.daily.temperature_2m_min;
    const codes = weatherData.daily.weathercode;

    // 3. Montar previsão formatada (5 dias)
    const forecast = days.slice(0, 5).map((date, index) => ({
      date,
      max: maxTemps[index],
      min: minTemps[index],
      description: weatherDescriptions[codes[index]] || "Desconhecido"
    }));

    return {
      city: `${name}, ${country}`,
      forecast
    };

  } catch (error) {
    return {
      error: true,
      message: error.message
    };
  }
}

function renderForecast(result, container) {
  if (result.error) {
    container.innerHTML = `<p class="error">${result.message}</p>`;
    return;
  }

  let html = `<div class="card">
    <strong>${result.city} - Próximos 5 dias</strong><br><br>`;

  result.forecast.forEach(day => {
    html += `
      📅 ${day.date}<br>
      🌡️ Máx: ${day.max}°C | Mín: ${day.min}°C<br>
      ☁️ ${day.description}<br><br>
    `;
  });

  html += `</div>`;

  container.innerHTML = html;
}

async function buscarPrevisao() {
  const input = document.getElementById("citiesInput").value;
  const resultsDiv = document.getElementById("results");

  resultsDiv.innerHTML = "Carregando previsão...";

  const result = await getForecast5Days(input);

  renderForecast(result, resultsDiv);
}

// Evento do botão
document.getElementById("searchBtn").addEventListener("click", buscarClima);
document.getElementById("forecastBtn").addEventListener("click", async  () => {
    const input = document.getElementById("citiesInput").value;
    const resultsDiv = document.getElementById("results");

    resultsDiv.innerHTML = "Carregando previsão...";

    const result = await getForecast5Days(input);

    renderForecast(result, resultsDiv);
  });