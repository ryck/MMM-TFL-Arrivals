# MMM-TFL-Arrivals

This is a module for [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror).

This module gets real time arrival predictions for specific stops using the TfL API.

![](screenshots/due.png)
![](screenshots/late.png)

### Icons

Each arrival shows a [Lucide](https://lucide.dev) icon for its TfL mode:

![](screenshots/icons.png)

| Mode | Icon |
| --- | --- |
| `bus` | `bus-front` |
| `tube` | `train-front-tunnel` |
| `tram` | `tram-front` |
| `dlr`, `overground`, `elizabeth-line`, `national-rail` | `train-front` |
| `river-bus` | `ship` |
| `cable-car` | `cable-car` |

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/ryck/MMM-TFL-Arrivals
```

## Update

```bash
cd ~/MagicMirror/modules/MMM-TFL-Arrivals
git pull
```

## Config

The entry in `config.js` can include the following options:

| Option             | Description                                                                                                                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `naptanId`         | **Required** A StopPoint id (e.g. `940GZZLUAS` or `490011739N`). See [Find your StopPoint id](#find-your-stoppoint-id).<br><br>**Type:** `string`<br>                                                                                                  |
| `app_key`          | Optional. Your API key from the [TfL API portal](https://api-portal.tfl.gov.uk/). The API works without one, but a key raises TfL's rate limit. Can be kept out of `config.js`, see [Keep your key secret](#keep-your-key-secret). (TfL no longer uses `app_id`.)<br><br>**Type:** `string`<br> |
| `updateInterval`   | How often the arrival information is updated (milliseconds).<br><br>**Type:** `integer`<br>**Default value:** `60 * 1000` (1 minute)                                                                                                                                                |
| `fade`             | Fade the future events to black. (Gradient) <br><br>**Type:** `bool`<br>**Possible values:** `true` or `false` <br> **Default value:** `true`                                                                                                         |
| `fadePoint`        | Where to start fade? <br><br>**Type:** `number`<br>**Possible values:** `0` (top of the list) - `1` (bottom of list) <br> **Default value:** `0.25`                                                                                                     |
| `initialLoadDelay` | The initial delay before the first request. Useful if several modules share the same API key. (Milliseconds) <br><br>**Type:** `integer`<br>**Possible values:** `1000` - `5000` <br> **Default value:** `0` |
| `animationSpeed`   | Speed of the update animation. (Milliseconds) <br><br>**Type:** `integer`<br>**Possible values:**`0` - `5000` <br> **Default value:** `2000` (2 seconds)                                                                                              |
| `lateThreshold`    | How many minutes is late?<br><br>**Type:** `integer`<br>**Default value:** `2 min`                                                                                                                                                                    |
| `limit`            | Number of arrivals to show.<br><br>**Type:** `integer`<br>**Default:** 5                                                                                                                                                                           |
| `color`            | Use some accent colors for due and late status <br><br>**Type:** `bool`<br>**Possible values:** `true` or `false` <br> **Default value:** `true`                                                                                                      |
| `debug`            | Show debug information. <br><br> **Possible values:** `true` or `false` <br> **Default value:** `false`                                                                                                                                               |

Here is an example of an entry in `config.js`

```js
{
	module: 'MMM-TFL-Arrivals',
	position: 'bottom_left',
	header: 'Bus Arrivals',
	config: {
		app_key: "${SECRET_TFL_APP_KEY}", // optional, see "Keep your key secret"
		naptanId: "940GZZLUBLM", // StopPoint id
		animationSpeed: 1000,
		fade: true,
		fadePoint: 0.25, // Start on 1/4th of the list.
		limit: 5,
		initialLoadDelay: 0,
		color: true,
		debug: false
	}
},
```

If `header` is not set, the stop name returned by TfL is used as the header.

## Find your StopPoint id

1. Search by name: `https://api.tfl.gov.uk/StopPoint/Search/{name}` (e.g. `.../StopPoint/Search/Stanford Way`) and copy the `id` of the matching stop.
2. Open `https://api.tfl.gov.uk/StopPoint/{id}`: each stop/platform in the response has a `naptanId` (just above its `indicator`). Use the one for the direction you want.

## Keep your key secret

MagicMirror² sends `config.js` to the browser. With MagicMirror² **2.35.0 or newer** you can keep the key on the server instead: put `SECRET_TFL_APP_KEY=your_key` in `~/MagicMirror/config/config.env` and use `app_key: "${SECRET_TFL_APP_KEY}"` in `config.js`. The browser only sees a placeholder. This does not work with `cors: "allowAll"`.

## Dependencies

- No dependencies (viva modern JavaScript!)

## Thanks To...

- [Nick Wootton](https://github.com/nwootton) for the [MMM-UKLiveBusStopInfo](https://github.com/nwootton/MMM-UKLiveBusStopInfo) module, which I used as reference.
- [Nigel Daniels](https://github.com/nigel-daniels/) for the [MMM-Tube-Status](https://github.com/nigel-daniels/MMM-Tube-Status) module, which I used as reference.
- [Michael Teeuw](https://github.com/MichMich) for the [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror/) framework that made this module possible.
- [Transport for London](https://tfl.gov.uk) for the guides and information they publish on their API.
- [Lucide](https://lucide.dev) for the transport icons (ISC License).
