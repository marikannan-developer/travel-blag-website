

const OPENWEATHER_API_KEY = ""; // <-- paste OpenWeather API key here (optional)
const GEONAMES_USERNAME = "";   // <-- paste GeoNames username here (optional)


function el(id) { return document.getElementById(id); }

function showLoader(target) {
  target.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px">
      <div style="width:36px;height:36px;border-radius:50%;border:4px solid #e6eefb;border-top-color:#0b74ff;animation:spin 1s linear infinite"></div>
      <div>Loading…</div>
    </div>
    <style>
      @keyframes spin { to { transform: rotate(360deg); } }
    </style>
  `;
}

function showError(target, msg) {
  target.innerHTML = `<div style="color:#b00020;font-weight:700">${msg}</div>`;
}

/* ----------------- MAIN: searchCountry ----------------- */
async function searchCountry() {
  const q = (el("countryInput")?.value || "").trim();
  const result = el("result");
  if (!q) { alert("Please enter a country name"); return; }
  showLoader(result);

  try {
    
    const rcResp = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(q)}?fullText=false`);
    if (!rcResp.ok) throw new Error("Country not found");
    const rcJson = await rcResp.json();
    const country = rcJson[0];
    if (!country) throw new Error("No data received for that country");

    // Build the UI and show immediately
    renderCountryCard(result, country);

   
    if (OPENWEATHER_API_KEY) {
      try {
        if (country.capitalInfo && country.capitalInfo.latlng) {
          const [lat, lon] = country.capitalInfo.latlng;
          fetchWeatherByCoords(lat, lon);
        } else if (country.capital && country.capital.length) {
          fetchWeatherByCity(country.capital[0]);
        } else {
          attachWeatherMessage("Weather: Location not available");
        }
      } catch (wErr) {
        attachWeatherMessage("Weather: error");
        console.warn("Weather fetch failed", wErr);
      }
    } else {
      attachWeatherMessage("Weather: (add OpenWeather key to enable)");
    }


    if (GEONAMES_USERNAME) {
      fetchPlaces(country);
    } else {
      attachPlacesMessage(result, "Places: (add GeoNames username to enable)");
    }

   
  } catch (err) {
    console.error(err);
    showError(result, "Sorry — could not fetch country data. Try a different name.");
  }
}


function renderCountryCard(target, c) {
  
  const name = c.name?.common || "—";
  const official = c.name?.official || "";
  const flag = c.flags?.svg || c.flags?.png || "";
  const capital = (c.capital && c.capital[0]) ? c.capital[0] : "—";
  const region = c.region || "—";
  const subregion = c.subregion ? ` • ${c.subregion}` : "";
  const population = c.population ? numberWithCommas(c.population) : "—";
  const languages = c.languages ? Object.values(c.languages).join(", ") : "—";
  const currencies = c.currencies ? Object.values(c.currencies).map(x => x.name).join(", ") : "—";

  
  const photoUrl = `https://source.unsplash.com/1200x600/?${encodeURIComponent(name)},travel,landscape`;

 
  const mapQuery = encodeURIComponent(capital !== "—" ? `${name} ${capital}` : name);
  const mapIframe = `<iframe title="map" width="100%" height="320" frameborder="0" loading="lazy" src="https://www.google.com/maps?q=${mapQuery}&output=embed"></iframe>`;

  
  const html = `
    <div class="country-card" style="font-family:inherit">
      <div style="display:grid;grid-template-columns:1fr 360px;gap:18px">
        <div>
          <img src="${photoUrl}" alt="${name} photo" style="width:100%;height:320px;object-fit:cover;border-radius:12px;box-shadow:0 8px 30px rgba(11,116,255,0.12)" />
          <h2 style="margin:14px 0 6px;color:#0b74ff">${name}</h2>
          <div style="color:#444;margin-bottom:12px">${official ? `<em style="color:#666">${official}</em>` : ""}</div>

          <div class="info" style="background:white;padding:14px;border-radius:10px;box-shadow:0 6px 20px rgba(2,6,23,0.06)">
            <p><strong style="color:#0b74ff">Capital:</strong> ${capital}</p>
            <p><strong style="color:#0b74ff">Region:</strong> ${region}${subregion}</p>
            <p><strong style="color:#0b74ff">Population:</strong> ${population}</p>
            <p><strong style="color:#0b74ff">Languages:</strong> ${languages}</p>
            <p><strong style="color:#0b74ff">Currencies:</strong> ${currencies}</p>
          </div>

          <div id="placesBox" style="margin-top:14px"></div>

        </div>

        <div>
          <div style="background:white;padding:12px;border-radius:12px;box-shadow:0 6px 20px rgba(2,6,23,0.06)">
            <div style="display:flex;gap:12px;align-items:center">
              <img src="${flag}" alt="${name} flag" style="width:84px;height:56px;object-fit:cover;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,0.08)" />
              <div>
                <div style="font-weight:700">${name}</div>
                <div style="color:#666;font-size:14px">${capital} • ${region}</div>
              </div>
            </div>

            <div id="weatherBox" style="margin-top:14px"></div>

            <div style="margin-top:14px">
              <h4 style="margin:0 0 8px 0;color:#0b74ff">Map</h4>
              ${mapIframe}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  target.innerHTML = html;
}


async function fetchWeatherByCoords(lat, lon) {
  const box = ensureWeatherBox();
  box.innerHTML = `<div style="color:#444">Loading weather…</div>`;
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather not available");
    const w = await res.json();
    renderWeather(w);
  } catch (err) {
    console.warn(err);
    box.innerHTML = `<div style="color:#b00020">Weather unavailable</div>`;
  }
}

async function fetchWeatherByCity(city) {
  const box = ensureWeatherBox();
  box.innerHTML = `<div style="color:#444">Loading weather…</div>`;
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather not available");
    const w = await res.json();
    renderWeather(w);
  } catch (err) {
    console.warn(err);
    box.innerHTML = `<div style="color:#b00020">Weather unavailable</div>`;
  }
}

function renderWeather(w) {
  const box = ensureWeatherBox();
  const icon = w.weather && w.weather[0] && w.weather[0].icon ? `https://openweathermap.org/img/wn/${w.weather[0].icon}@2x.png` : "";
  box.innerHTML = `
    <h4 style="margin:0;color:#0b74ff">Weather</h4>
    <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
      ${icon ? `<img src="${icon}" width="64" height="64" alt="weather">` : ""}
      <div>
        <div style="font-weight:700">${w.name} • ${w.weather[0].main} • ${Math.round(w.main.temp)}°C</div>
        <div style="color:#666;font-size:14px">Feels like ${Math.round(w.main.feels_like)}°C • Humidity ${w.main.humidity}%</div>
      </div>
    </div>
  `;
}

function ensureWeatherBox() {
  const box = document.getElementById("weatherBox");
  if (box) return box;
  // fallback: create it near result
  const res = el("result");
  const fallback = document.createElement("div");
  fallback.id = "weatherBox";
  res.appendChild(fallback);
  return fallback;
}

function attachWeatherMessage(msg) {
  const box = ensureWeatherBox();
  box.innerHTML = `<div style="color:#666">${msg}</div>`;
}


async function fetchPlaces(country) {
  const placesBox = document.getElementById("placesBox");
  if (!placesBox) return;
  placesBox.innerHTML = `<div style="color:#444">Loading popular places…</div>`;

  try {

    const name = country.capital && country.capital[0] ? country.capital[0] : country.name.common;
    // GeoNames 'search' with featureClass = P (populated place) and maxRows
    const url = `https://secure.geonames.org/searchJSON?q=${encodeURIComponent(name)}&maxRows=10&username=${encodeURIComponent(GEONAMES_USERNAME)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Places fetch failed");
    const data = await res.json();
    if (!data.geonames || data.geonames.length === 0) {
      placesBox.innerHTML = `<div style="color:#666">No places found</div>`;
      return;
    }

    const listHtml = data.geonames.slice(0, 7).map(g => {
      const placeName = g.name;
      const admin = g.adminName1 ? `, ${g.adminName1}` : "";
      const countryCode = g.countryCode ? ` • ${g.countryCode}` : "";
      return `<li style="padding:8px 0;border-bottom:1px dashed #eee">${placeName}${admin}${countryCode}</li>`;
    }).join("");

    placesBox.innerHTML = `
      <h4 style="margin:10px 0 8px;color:#0b74ff">Nearby / Popular Places</h4>
      <ul style="list-style:none;padding-left:0">${listHtml}</ul>
    `;
  } catch (err) {
    console.warn(err);
    placesBox.innerHTML = `<div style="color:#b00020">Places unavailable</div>`;
  }
}

function attachPlacesMessage(target, msg) {
  // `target` may be the main result element or specific box; accept both
  let placesBox = document.getElementById("placesBox");
  if (!placesBox) {
    // find result container and append small note if not present
    const res = el("result");
    if (!res) return;
    const div = document.createElement("div");
    div.id = "placesBox";
    div.style.marginTop = "12px";
    div.innerHTML = `<div style="color:#666">${msg}</div>`;
    res.appendChild(div);
  } else {
    placesBox.innerHTML = `<div style="color:#666">${msg}</div>`;
  }
}


function numberWithCommas(x) {
  if (x == null) return x;
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}


(function attachInputKey() {
  const input = el("countryInput");
  if (!input) return;
  input.addEventListener("keydown", function(ev) {
    if (ev.key === "Enter") {
      ev.preventDefault();
      searchCountry();
    }
  });
})();


window.searchCountry = searchCountry;


function contacts(){
  window.location.href="contact.html"
}


function blag(){
  window.location.href="blag/blag.html"
}