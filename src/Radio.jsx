import { useEffect, useState } from "react";
import { RadioBrowserApi } from "radio-browser-api";
import AudioPlayer from "react-h5-audio-player";
import "react-h5-audio-player/lib/styles.css";
import defaultImage from "./radio.jpg";

export default function Radio() {
  const [stations, setStations] = useState([]);
  const [stationFilter, setStationFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState(""); // Nuovo stato per la ricerca
  const [activeStation, setActiveStation] = useState(null); // Stato per tracciare la stazione attiva

  useEffect(() => {
    const fetchStations = async () => {
      const cachedStations = sessionStorage.getItem(stationFilter);
      if (cachedStations) {
        setStations(JSON.parse(cachedStations));
      } else {
        const data = await setupApi(stationFilter);
        setStations(data);
        sessionStorage.setItem(stationFilter, JSON.stringify(data));
      }
    };

    fetchStations();
  }, [stationFilter]);

  const setupApi = async (filter) => {
    const api = new RadioBrowserApi(fetch.bind(window), "My Radio App");

    return await api.searchStations({
      language: "romanian",
      country: "Romania",
      tag: filter,
      limit: 100,
    });
  };

  const filters = [
    "classical",
    "country",
    "dance",
    "disco",
    "reggaeton",
    "reggae",
    "house",
    "jazz",
    "pop",
    "rap",
    "retro",
    "rock",
  ];

  const setDefaultSrc = (event) => {
    event.target.src = defaultImage;
    event.target.alt = "Default radio station logo";
  };

  const handlePlay = (stationUrl) => {
    if (activeStation && activeStation !== stationUrl) {
      const audioElement = document.querySelector(`audio[src="${activeStation}"]`);
      if (audioElement) {
        audioElement.pause(); // Interrompe la stazione precedente
      }
    }
    setActiveStation(stationUrl); // Aggiorna la stazione attiva
  };

  // Filtrare le stazioni in base alla ricerca
  const filteredStations = stations.filter((station) =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="radio">
      <div className="filters">
        {filters.map((filter) => (
          <span
            key={filter}
            className={stationFilter === filter ? "selected" : ""}
            onClick={() => 
              setStationFilter(filter)
            }
          >
            {filter}
          </span>
        ))}
      </div>
      <div className="search">
        <input
          type="text"
          placeholder="Cerca una stazione..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)} // Aggiorna lo stato della ricerca
        />
      </div>
      <div className="stations">
        {filteredStations && filteredStations.length > 0 ? (
          filteredStations.map((station) => (
            <div className="station" key={station.stationuuid}>
              <div className="stationName">
                <img
                  className="logo"
                  src={station.favicon}
                  alt={`${station.name} logo`}
                  onError={setDefaultSrc}
                />
                <div className="name">{station.name}</div>
              </div>
              <AudioPlayer
                className="player"
                src={station.urlResolved}
                showJumpControls={false}
                layout="stacked"
                customProgressBarSection={[]}
                customControlsSection={["MAIN_CONTROLS", "VOLUME_CONTROLS"]}
                autoPlayAfterSrcChange={false}
                style={{ maxWidth: "200px" }}
                onPlay={() => handlePlay(station.urlResolved)} // Gestisce la stazione attiva
              />
            </div>
          ))
        ) : (
          <div>Nessuna stazione trovata</div>
        )}
      </div>
    </div>
  );
}
