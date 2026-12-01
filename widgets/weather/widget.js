/* Orbit Widget — Weather */
WidgetManager.register('weather', {
  title: 'Weather',
  icon: '🌤️',
  description: 'Current weather conditions and forecast',
  defaultSize: { w: 4, h: 4 },
  minSize: { w: 3, h: 3 },
  defaultConfig: { location: 'Boise', units: 'imperial' },

  init(container, config, instanceId) {
    container.innerHTML = `
      <div class="weather-widget" id="weather-${instanceId}">
        <div class="weather-loading">Loading weather...</div>
      </div>
      <style>
        .weather-widget { height: 100%; display: flex; flex-direction: column; }
        .weather-loading { color: var(--text-muted); text-align: center; padding: 20px; }
        .weather-error { color: var(--danger); text-align: center; padding: 20px; font-size: 0.85em; }
        .weather-current {
          display: flex;
          align-items: center;
          gap: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--border-subtle);
          margin-bottom: 10px;
        }
        .weather-icon { font-size: 2.8em; line-height: 1; }
        .weather-temp { font-size: 2.2em; font-weight: 700; color: var(--text-primary); font-family: var(--font-mono); }
        .weather-details { flex: 1; }
        .weather-desc { font-size: 0.9em; color: var(--text-secondary); text-transform: capitalize; }
        .weather-meta { font-size: 0.75em; color: var(--text-muted); margin-top: 2px; }
        .weather-location { font-size: 0.8em; color: var(--text-muted); margin-bottom: 8px; display: flex; align-items: center; gap: 4px; }
        .weather-forecast { flex: 1; display: flex; gap: 4px; justify-content: space-between; }
        .forecast-day {
          flex: 1;
          text-align: center;
          padding: 6px 2px;
          border-radius: var(--radius-sm);
          background: var(--bg-tertiary);
        }
        .forecast-day .day-name { font-size: 0.7em; color: var(--text-muted); font-weight: 600; }
        .forecast-day .day-icon { font-size: 1.3em; margin: 3px 0; }
        .forecast-day .day-temp { font-size: 0.75em; font-family: var(--font-mono); }
        .forecast-day .day-high { color: var(--text-primary); font-weight: 600; }
        .forecast-day .day-low { color: var(--text-muted); }
      </style>
    `;

    this._fetchWeather(container, config, instanceId);
    this._intervals = this._intervals || {};
    this._intervals[instanceId] = setInterval(
      () => this._fetchWeather(container, config, instanceId),
      15 * 60 * 1000 // Refresh every 15 min
    );
  },

  async _fetchWeather(container, config, instanceId) {
    const el = document.getElementById('weather-' + instanceId);
    if (!el) return;

    try {
      // Use Open-Meteo (free, no API key needed)
      // First geocode the location
      const geoResp = await fetch(
        'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(config.location) + '&count=1&language=en'
      );
      const geoData = await geoResp.json();

      if (!geoData.results || geoData.results.length === 0) {
        el.innerHTML = '<div class="weather-error">Location not found: ' +
          config.location + '</div>';
        return;
      }

      const loc = geoData.results[0];
      const isF = config.units === 'imperial';
      const tempUnit = isF ? 'fahrenheit' : 'celsius';
      const windUnit = isF ? 'mph' : 'kmh';

      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.latitude +
        '&longitude=' + loc.longitude +
        '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
        '&temperature_unit=' + tempUnit +
        '&wind_speed_unit=' + windUnit +
        '&forecast_days=5&timezone=auto';

      const resp = await fetch(url);
      const data = await resp.json();

      const wmo = this._wmoCode(data.current.weather_code);
      const temp = Math.round(data.current.temperature_2m);
      const humidity = data.current.relative_humidity_2m;
      const wind = Math.round(data.current.wind_speed_10m);
      const unit = isF ? '°F' : '°C';
      const windU = isF ? 'mph' : 'km/h';

      let html = '<div class="weather-location">📍 ' + loc.name;
      if (loc.admin1) html += ', ' + loc.admin1;
      html += '</div>';

      html += '<div class="weather-current">' +
        '<div class="weather-icon">' + wmo.icon + '</div>' +
        '<div class="weather-temp">' + temp + unit + '</div>' +
        '<div class="weather-details">' +
          '<div class="weather-desc">' + wmo.desc + '</div>' +
          '<div class="weather-meta">💧 ' + humidity + '% &nbsp; 💨 ' + wind + ' ' + windU + '</div>' +
        '</div>' +
      '</div>';

      // Forecast
      html += '<div class="weather-forecast">';
      const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      for (let i = 0; i < Math.min(5, data.daily.time.length); i++) {
        const date = new Date(data.daily.time[i] + 'T12:00:00');
        const dayName = i === 0 ? 'Today' : days[date.getDay()];
        const fwmo = this._wmoCode(data.daily.weather_code[i]);
        const hi = Math.round(data.daily.temperature_2m_max[i]);
        const lo = Math.round(data.daily.temperature_2m_min[i]);

        html += '<div class="forecast-day">' +
          '<div class="day-name">' + dayName + '</div>' +
          '<div class="day-icon">' + fwmo.icon + '</div>' +
          '<div class="day-temp"><span class="day-high">' + hi + '°</span> ' +
          '<span class="day-low">' + lo + '°</span></div>' +
        '</div>';
      }
      html += '</div>';

      el.innerHTML = html;
    } catch (err) {
      el.innerHTML = '<div class="weather-error">Failed to load weather<br><small>' +
        err.message + '</small></div>';
    }
  },

  _wmoCode(code) {
    const map = {
      0: { icon: '☀️', desc: 'Clear sky' },
      1: { icon: '🌤️', desc: 'Mainly clear' },
      2: { icon: '⛅', desc: 'Partly cloudy' },
      3: { icon: '☁️', desc: 'Overcast' },
      45: { icon: '🌫️', desc: 'Fog' },
      48: { icon: '🌫️', desc: 'Depositing rime fog' },
      51: { icon: '🌦️', desc: 'Light drizzle' },
      53: { icon: '🌦️', desc: 'Moderate drizzle' },
      55: { icon: '🌧️', desc: 'Dense drizzle' },
      61: { icon: '🌧️', desc: 'Slight rain' },
      63: { icon: '🌧️', desc: 'Moderate rain' },
      65: { icon: '🌧️', desc: 'Heavy rain' },
      66: { icon: '🌨️', desc: 'Freezing rain' },
      67: { icon: '🌨️', desc: 'Heavy freezing rain' },
      71: { icon: '🌨️', desc: 'Slight snow' },
      73: { icon: '❄️', desc: 'Moderate snow' },
      75: { icon: '❄️', desc: 'Heavy snow' },
      77: { icon: '🌨️', desc: 'Snow grains' },
      80: { icon: '🌦️', desc: 'Slight showers' },
      81: { icon: '🌧️', desc: 'Moderate showers' },
      82: { icon: '⛈️', desc: 'Violent showers' },
      85: { icon: '🌨️', desc: 'Slight snow showers' },
      86: { icon: '❄️', desc: 'Heavy snow showers' },
      95: { icon: '⛈️', desc: 'Thunderstorm' },
      96: { icon: '⛈️', desc: 'Thunderstorm with hail' },
      99: { icon: '⛈️', desc: 'Thunderstorm with heavy hail' }
    };
    return map[code] || { icon: '🌡️', desc: 'Unknown' };
  },

  destroy(container, instanceId) {
    if (this._intervals && this._intervals[instanceId]) {
      clearInterval(this._intervals[instanceId]);
      delete this._intervals[instanceId];
    }
  },

  getConfig(container, config, instanceId, onSave) {
    const loc = prompt('Location (city name):', config.location || 'Boise');
    if (loc !== null && loc.trim()) {
      const imperial = confirm('Use Fahrenheit? (Cancel for Celsius)');
      onSave({ location: loc.trim(), units: imperial ? 'imperial' : 'metric' });
    }
  }
});
