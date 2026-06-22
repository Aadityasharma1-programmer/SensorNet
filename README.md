# SensorNet — Factory IoT Dashboard

A beautiful, premium, real-time IoT dashboard for monitoring factory floor sensors. SensorNet displays environmental metrics (Temperature, Humidity, CO₂, and atmospheric Pressure) with live charts, status indicators, and an event logger. It supports both **mock (simulated) data** for local demos and a **live AWS API integration** (API Gateway + Lambda).

![License](https://img.shields.io/github/license/username/repo?style=flat-square)
![Tech Stack](https://img.shields.io/badge/tech-HTML5%20%7C%20CSS3%20%7C%20JS%20(ES6)-blue?style=flat-square)
![Chart.js](https://img.shields.io/badge/charts-Chart.js-orange?style=flat-square)

---

## 🚀 Features

- **Live Environmental Metrics**: Real-time cards displaying Temperature, Humidity, CO₂, and Pressure.
- **Dynamic Charting**: Live line, bar, and trend charts updated continuously using `Chart.js`.
- **Active Node Management**: Track online/offline statuses and warning flags for individual sensor nodes (`SN-4821`, `SN-4822`, etc.).
- **Live / Simulated Modes**: 
  - **Simulated (Demo)**: Generate random but realistic factory sensor readings locally.
  - **Live AWS API**: Connect to your own AWS API Gateway endpoint querying active IoT sensor data.
- **Configurable Alerts**: Customize temperature thresholds to trigger real-time warning banners.
- **Event Log**: Historical event tracking for connections, sensor warnings, and system status updates.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla CSS3 (custom layouts & animations), Javascript (ES6)
- **Charts**: [Chart.js](https://www.chartjs.org/) via CDN
- **Fonts**: Google Fonts (JetBrains Mono & Syne)

---

## 💻 Getting Started

### 1. Run Locally
Since this is a lightweight static application, there are no dependencies or build steps required.

* **Option A: Direct Execution**
  Simply open [index.html](index.html) in any web browser.

* **Option B: Run a Local Web Server**
  If you have Python or Node installed, you can start a local development server:
  ```bash
  # Python
  python -m http.server 8080

  # Node / npm
  npx http-server
  ```
  Then open `http://localhost:8080` in your browser.

---

## ☁️ Connecting to AWS IoT Data Source

Click the **Settings Gear (⚙)** icon in the top header to configure the data source:
1. Switch the **Data mode** to **Live AWS API**.
2. Input your **API Gateway URL**.
3. Set your preferred **Refresh interval**.

### Expected JSON Payload Format
Your API Gateway endpoint should return either a single JSON object or an array of objects in the following format:

```json
{
  "sensor_id": "SN-4821",
  "temp": 36.2,
  "humidity": 54.1,
  "co2": 431,
  "pressure": 1013.5,
  "ts": 1717430400
}
```
