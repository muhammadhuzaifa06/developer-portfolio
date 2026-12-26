"use client";
import { useState } from "react";
import { Wifi, WifiOff, RotateCcw, Check, Unplug } from "lucide-react";
import { profile } from "./profile";

const local = ["A1", "A2", "A3", "B1", "B2", "B3"];
const seats = ["A", "B"].flatMap((row) =>
  [1, 2, 3, 4, 5, 6].map((n) => row + n),
);
export function Localis() {
  const [online, setOnline] = useState(false);
  const [booked, book] = useState<string[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [info, say] = useState("Select a silver seat to book it offline.");
  function reserve(id: string) {
    if (booked.includes(id) || (!online && !local.includes(id))) return;
    book([...booked, id]);
    if (!online) setQueue([...queue, id]);
    say(
      online
        ? "Seat " + id + " confirmed."
        : "Seat " + id + " saved here. Reconnect to sync.",
    );
  }
  function connect() {
    if (!online) {
      say(
        queue.length
          ? "Synced " +
              queue.length +
              " booking" +
              (queue.length === 1 ? "" : "s") +
              ". All available seats are online."
          : "Connected. Choose any available seat.",
      );
      setQueue([]);
    } else say("Offline. Only local seats can be booked.");
    setOnline(!online);
  }
  return (
    <article className="project">
      <div className="projectText">
        <span className="eyebrow">
          <Unplug size={16} /> Offline-first systems
        </span>
        <h3>LOCALIS</h3>
        <p>
          What happens when the booking server goes down? I built a prototype
          that assigns a set of seats to each counter in advance. During an
          outage, a counter can still sell its own seats.
        </p>
        <p>
          Try the simulation, then reconnect to see the saved bookings sync.
        </p>
        <a
          className="btn dark"
          href={profile.demo}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open LOCALIS prototype
        </a>
      </div>
      <div className="stage">
        <div className="lab">
          <div className="flex items-center justify-between gap-2">
            <strong>Booking simulation</strong>
            <span className="flex items-center gap-1 text-sm">
              {online ? <Wifi size={16} /> : <WifiOff size={16} />}
              {online ? "Online" : "Offline"}
            </span>
          </div>
          <div className="theatre">
            {seats.map((id) => {
              const taken = booked.includes(id),
                blocked = !online && !local.includes(id);
              return (
                <button
                  key={id}
                  disabled={taken || blocked}
                  className={taken ? "taken" : blocked ? "locked" : ""}
                  onClick={() => reserve(id)}
                  aria-label={
                    id +
                    (taken
                      ? " booked"
                      : blocked
                        ? " unavailable offline"
                        : " book seat")
                  }
                >
                  {taken ? <Check size={16} /> : id}
                </button>
              );
            })}
          </div>
          <div className="notice" aria-live="polite">
            {info}
          </div>
          <div className="flex justify-between items-center gap-2">
            <button className="switch" onClick={connect}>
              {online ? "Go offline" : "Reconnect"}
            </button>
            <span className="text-sm">{queue.length} pending</span>
            <button
              className="reset flex items-center gap-1"
              onClick={() => {
                setOnline(false);
                book([]);
                setQueue([]);
                say("Select a silver seat to book it offline.");
              }}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

