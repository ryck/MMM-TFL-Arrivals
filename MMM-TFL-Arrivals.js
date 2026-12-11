/* MagicMirror² Module: MMM-TFL-Arrivals
 * By Ricardo Gonzalez https://github.com/ryck/MMM-TFL-Arrivals
 * MIT Licensed.
 */
/* Transport icons from Lucide (https://lucide.dev), ISC License:
 *
 * Copyright (c) 2026 Lucide Icons and Contributors
 *
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 *
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
 * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
 * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
 * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
 * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
 * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
 * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
 */
const LUCIDE_ICONS = {
    "bus-front":
      '<path d="M4 6 2 7" /><path d="M10 6h4" /><path d="m22 7-2-1" /><rect width="16" height="16" x="4" y="3" rx="2" /><path d="M4 11h16" /><path d="M8 15h.01" /><path d="M16 15h.01" /><path d="M6 19v2" /><path d="M18 21v-2" />',
    "tram-front":
      '<rect width="16" height="16" x="4" y="3" rx="2" /><path d="M4 11h16" /><path d="M12 3v8" /><path d="m8 19-2 3" /><path d="m18 22-2-3" /><path d="M8 15h.01" /><path d="M16 15h.01" />',
    "train-front":
      '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1" /><path d="m9 15-1-1" /><path d="m15 15 1-1" /><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z" /><path d="m8 19-2 3" /><path d="m16 19 2 3" />',
    "train-front-tunnel":
      '<path d="M2 22V12a10 10 0 1 1 20 0v10" /><path d="M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8" /><path d="M10 15h.01" /><path d="M14 15h.01" /><path d="M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z" /><path d="m9 19-2 3" /><path d="m15 19 2 3" />',
    "ship":
      '<path d="M12 2v2" /><path d="M12 9.189V13" /><path d="M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6" /><path d="M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76" /><path d="M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />',
    "cable-car":
      '<path d="M10 3h.01" /><path d="M14 2h.01" /><path d="m2 9 20-5" /><path d="M12 12V6.5" /><rect width="16" height="10" x="4" y="12" rx="3" /><path d="M9 12v5" /><path d="M15 12v5" /><path d="M4 17h16" />',
};

// TfL modeName → Lucide icon
const MODE_ICONS = {
  bus: "bus-front",
  tube: "train-front-tunnel",
  tram: "tram-front",
  dlr: "train-front",
  overground: "train-front",
  "elizabeth-line": "train-front",
  "national-rail": "train-front",
  "river-bus": "ship",
  "cable-car": "cable-car",
};

Module.register("MMM-TFL-Arrivals", {
  defaults: {
    app_key: "", // Optional: raises TfL's rate limit
    naptanId: "", // StopPoint id
    updateInterval: 60 * 1 * 1000, // Every minute
    animationSpeed: 2000,
    fade: true,
    fadePoint: 0.25, // Start on 1/4th of the list.
    limit: 5,
    lateThreshold: 2,
    initialLoadDelay: 0, // start delay in milliseconds.
    color: true,
    debug: false,
  },
  start: function () {
    Log.log("Starting module: " + this.name);
    if (this.data.classes === "MMM-TFL-Arrivals") {
      this.data.classes = "bright medium";
    }
    // Set up the local values, here we construct the request url to use
    this.apiBase = "https://api.tfl.gov.uk/StopPoint/";
    this.loaded = false;
    this.buses = {};
    this.stopName = null;
    this.updateTimer = null;
    this.url =
      this.apiBase +
      encodeURIComponent(String(this.config.naptanId).trim()) +
      "/arrivals" +
      this.getParams();
    this.scheduleUpdate(this.config.initialLoadDelay);
  },
  // updateBusInfo
  updateBusInfo: function () {
    this.sendSocketNotification("GET_TFL_ARRIVALS_DATA", {
      url: this.url,
      identifier: this.identifier,
      debug: this.config.debug,
    });
  },
  getStyles: function () {
    return ["MMM-TFL-Arrivals.css"];
  },
  //Define header for module: the configured header, or the stop name if none is set.
  getHeader: function () {
    return this.data.header || this.stopName || "";
  },
  // Override dom generator.
  getDom: function () {
    const wrapper = document.createElement("div");

    if (!this.config.naptanId) {
      wrapper.textContent = "Please set the StopPoint id (naptanId).";
      wrapper.className = "dimmed light small";
      return wrapper;
    }

    if (!this.loaded) {
      wrapper.textContent = "Loading bus arrival predictions...";
      wrapper.className = "dimmed light small";
      return wrapper;
    }

    //Dump bus data
    if (this.config.debug) {
      Log.info(this.buses);
    }

    // *** Start Building Table
    const bustable = document.createElement("table");
    bustable.className = "small";

    //If we have departure info
    if (this.buses.data !== null) {
      //Figure out how long the results are
      let counter = this.buses.data.length;

      //See if there are more results than requested and limit if necessary
      if (counter > this.config.limit) {
        counter = this.config.limit;
      }

      for (let t = 0; t < counter; t++) {
        const bus = this.buses.data[t];

        const row = document.createElement("tr");
        bustable.appendChild(row);

        //Route name/Number
        const routeCell = document.createElement("td");
        routeCell.className = "route";
        if (bus.modeName) {
          routeCell.className += " " + bus.modeName;
        }
        const icon = this.createIcon(MODE_ICONS[bus.modeName]);
        if (icon) {
          routeCell.appendChild(icon);
        }
        routeCell.append(bus.routeName + " ");
        row.appendChild(routeCell);

        //Direction Info
        const directionCell = document.createElement("td");
        directionCell.className = "dest";
        directionCell.textContent = bus.direction;
        row.appendChild(directionCell);

        //Time Tabled Departure
        const timeTabledCell = document.createElement("td");
        let timeToStation;
        timeTabledCell.className = "timeTabled";
        if (bus.timeToStation < 60) {
          timeToStation = "Due";
          if (this.config.color) {
            timeTabledCell.className += " due";
          }
        } else {
          const minutes = Math.floor(bus.timeToStation / 60);
          timeToStation = minutes + (minutes < 2 ? " min" : " mins");
          if (this.config.color && minutes < this.config.lateThreshold) {
            timeTabledCell.className += " late";
          }
        }

        timeTabledCell.textContent = timeToStation;
        row.appendChild(timeTabledCell);

        if (this.config.fade && this.config.fadePoint < 1) {
          if (this.config.fadePoint < 0) {
            this.config.fadePoint = 0;
          }
          // Fade over the rows actually shown (limit), not every arrival returned
          const startingPoint = counter * this.config.fadePoint;
          const steps = counter - startingPoint;
          if (t >= startingPoint) {
            const currentStep = t - startingPoint;
            row.style.opacity = 1 - (1 / steps) * currentStep;
          }
        }
      }
    } else {
      const row1 = document.createElement("tr");
      bustable.appendChild(row1);

      const messageCell = document.createElement("td");
      messageCell.textContent = this.buses.message;
      messageCell.className = "bright";
      row1.appendChild(messageCell);

      const row2 = document.createElement("tr");
      bustable.appendChild(row2);

      const timeCell = document.createElement("td");
      timeCell.textContent = this.buses.timestamp;
      timeCell.className = "bright";
      row2.appendChild(timeCell);
    }

    wrapper.appendChild(bustable);
    // *** End building results table

    return wrapper;
  },
  /* processBuses(data)
   * Uses the received data to set the various values into a new array.
   */
  processBuses: function (data, error) {
    //Check we have data back from API
    if (Array.isArray(data) && data.length !== 0) {
      if (this.config.debug) {
        Log.info(data);
      }
      //Define object to hold bus data
      this.buses = {};
      //Define array of departure info
      this.buses.data = [];
      //Define timestamp of current data
      this.buses.timestamp = this.formatTimestamp();
      //Define message holder
      this.buses.message = null;

      //Figure out how long the results are
      const counter = data.length;

      for (let i = 0; i < counter; i++) {
        const bus = data[i];

        if (this.config.debug) {
          Log.info(
            bus.stationName +
              ", " +
              bus.lineName +
              ", " +
              bus.towards +
              ", " +
              bus.expectedArrival +
              ", " +
              bus.timeToStation +
              ", " +
              bus.modeName
          );
        }
        this.buses.data.push({
          stopName: bus.stationName,
          routeName: bus.lineName,
          direction: bus.destinationName,
          expectedDeparture: bus.expectedArrival,
          timeToStation: bus.timeToStation,
          modeName: bus.modeName,
        });
      }

      this.buses.data.sort(function (a, b) {
        return a.timeToStation - b.timeToStation;
      });
      this.stopName = this.buses.data[0].stopName;
    } else {
      //No arrivals, or an error - set message
      this.buses.message = error || "No arrivals at the moment";
      this.buses.data = null;
      this.buses.timestamp = this.formatTimestamp();
      if (this.config.debug) {
        Log.error("No data returned");
        Log.error(this.buses);
      }
    }

    this.loaded = true;

    this.updateDom(this.config.animationSpeed);
  },
  getParams: function () {
    if (!this.config.app_key) {
      return "";
    }
    return "?" + new URLSearchParams({ app_key: this.config.app_key });
  },
  createIcon: function (name) {
    if (!LUCIDE_ICONS[name]) {
      return null;
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", `lucide lucide-${name}`);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = LUCIDE_ICONS[name]; // static markup from the table above
    return svg;
  },
  formatTimestamp: function () {
    return new Date().toLocaleString(this.getLocale(), {
      dateStyle: "long",
      timeStyle: "short",
    });
  },
  /* getLocale()
   * MagicMirror² leaves `locale` free-form: skip empty or invalid values (e.g. "", "en_GB")
   * instead of letting Intl throw a RangeError.
   */
  getLocale: function () {
    for (const candidate of [config.locale, config.language]) {
      const locale = String(candidate ?? "").replace(/_/g, "-");
      try {
        if (locale && Intl.DateTimeFormat.supportedLocalesOf(locale).length) {
          return locale;
        }
      } catch {
        // invalid tag, try the next candidate
      }
    }
    return undefined;
  },
  /* scheduleUpdate()
   * Schedule next update.
   * argument delay number - Milliseconds before next update. If empty, this.config.updateInterval is used.
   */
  scheduleUpdate: function (delay) {
    let nextLoad = this.config.updateInterval;
    if (typeof delay !== "undefined" && delay >= 0) {
      nextLoad = delay;
    }

    clearTimeout(this.updateTimer);
    this.updateTimer = setTimeout(() => {
      this.updateBusInfo();
    }, nextLoad);
  },
  // Process data returned
  socketNotificationReceived: function (notification, payload) {
    // Match by identifier: the URL the helper sees can differ (secrets are filled in server-side)
    if (notification === "TFL_ARRIVALS_DATA" && payload.identifier === this.identifier) {
      this.processBuses(payload.data, payload.error);
      this.scheduleUpdate(this.config.updateInterval);
    }
  },
});
