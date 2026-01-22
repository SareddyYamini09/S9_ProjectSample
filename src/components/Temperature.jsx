import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../components/styles.css";

const Temperature = () => {
    const [city, setCity] = useState("");
    const [temp, setTemp] = useState(null);
    const [bgClass, setBgClass] = useState("bg-default");

    const decideBackground = (longitude, timezone) => {
        const localHour = Number(
            new Date().toLocaleString("en-US", {
                timeZone: timezone,
                hour: "numeric",
                hour12: false
            })
        );

        if (longitude >= 0 && localHour >= 6 && localHour < 18) {
            setBgClass("bg-east-day");
        } else if (longitude >= 0) {
            setBgClass("bg-east-night");
        } else if (localHour >= 6 && localHour < 18) {
            setBgClass("bg-west-day");
        } else {
            setBgClass("bg-west-night");
        }
    };

    const getWeather = async () => {
        if (!city.trim()) {
            alert("Please enter a city name");
            return;
        }

        try {
            // 1️⃣ Get latitude & longitude
            const geoRes = await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                { params: { name: city, count: 1 } }
            );

            if (!geoRes.data.results) {
                alert("City not found");
                return;
            }

            const { latitude, longitude } = geoRes.data.results[0];

            // 2️⃣ Get weather
            const weatherRes = await axios.get(
                "https://api.open-meteo.com/v1/forecast",
                {
                    params: {
                        latitude,
                        longitude,
                        current_weather: true,
                        timezone: "auto"
                    }
                }
            );

            setTemp(weatherRes.data.current_weather.temperature);

            // 3️⃣ CHANGE BACKGROUND HERE (THIS WAS THE ISSUE)
            decideBackground(longitude, weatherRes.data.timezone);

        } catch (error) {
            console.error(error);
            alert("Error fetching data");
        }
    };

    return (
        <div className={`weather-app ${bgClass}`}>
            <div className="container">
                <div className="nav">
                    <Link to="/">Main Page</Link>
                    <Link to="/temperature">Weather Page</Link>
                </div>

                <h1>🌍 Colourful Weather App</h1>

                <input
                    type="text"
                    placeholder="Enter city name"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input"
                />

                <button onClick={getWeather} className="btn">
                    Get Temperature
                </button>

                {temp !== null && (
                    <h2 className="temp">
                        🌡 {temp} °C in {city}
                    </h2>
                )}
            </div>
        </div>
    );
};

export default Temperature;
