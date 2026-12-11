/* TfL Bus Arrival Predictions */

/* MagicMirror²
 * Module: MMM-TFL-Arrivals
 * By Ricardo Gonzalez
 * MIT Licensed.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");

// A stray "%" (e.g. in a mistyped secret) must not throw outside the request's error handling
const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

module.exports = NodeHelper.create({
  start: function () {
    Log.log("MMM-TFL-Arrivals helper started ...");
  },
  /* getTimetable()
   * Requests new data from TfL API.
   * Sends data (or an error message) back via socket.
   */
  getTimetable: async function (url, identifier, debug) {
    const reply = (data, error) =>
      this.sendSocketNotification("TFL_ARRIVALS_DATA", { identifier, data, error });

    // MagicMirror² resolves `${SECRET_*}` / `**SECRET_*` placeholders before they reach us;
    // one left over means the environment variable is missing
    const unresolvedSecret = safeDecode(url).match(
      /\$\{(SECRET_[^}]+)\}|\*\*(SECRET_[^*]+)\*\*/,
    );
    if (unresolvedSecret) {
      const secretName = unresolvedSecret[1] ?? unresolvedSecret[2];
      Log.error(`MMM-TFL-Arrivals: ${secretName} is not set. Add it to config/config.env.`);
      reply(null, `${secretName} is not set. Add it to config/config.env`);
      return;
    }

    if (debug) {
      Log.info(`MMM-TFL-Arrivals: fetching ${url.replace(/app_key=[^&]+/, "app_key=***")}`);
    }

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

      if (response.ok) {
        reply(await response.json(), null);
        return;
      }

      // TfL error bodies are either JSON ({ message }) or plain text ("Invalid app_key is provided.")
      const text = (await response.text().catch(() => "")).trim();
      let detail = text;
      try {
        detail = JSON.parse(text).message || "";
      } catch {
        // plain text body
      }
      const message =
        response.status === 404
          ? "Stop not found, check naptanId"
          : detail.slice(0, 120) || `TfL API error (HTTP ${response.status})`;
      Log.error(`MMM-TFL-Arrivals: API returned status ${response.status}: ${message}`);
      reply(null, message);
    } catch (error) {
      const cause = error.cause?.code || error.cause?.message;
      const message = cause ? `${error.message} (${cause})` : error.message;
      Log.error("MMM-TFL-Arrivals: Error fetching data", message);
      reply(null, `Unable to reach TfL: ${message}`);
    }
  },

  //Subclass socketNotificationReceived received.
  socketNotificationReceived: function (notification, payload) {
    if (notification === "GET_TFL_ARRIVALS_DATA") {
      this.getTimetable(payload.url, payload.identifier, payload.debug);
    }
  },
});
