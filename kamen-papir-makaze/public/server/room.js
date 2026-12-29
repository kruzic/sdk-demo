// Pravila igre. Izvršava ih server Kružića, a igrači ovu datoteku ne mogu da preuzmu.
const BEATS = { kamen: "makaze", makaze: "papir", papir: "kamen" };

export default {
  join(room) {
    if (room.players.length < 2 || room.state) return;
    room.memory = { ids: room.players.map((p) => p.id), picks: {} };
    room.setState({ phase: "pick" });
    room.setTimer("late", 15_000);
  },

  message(room, player, type, data) {
    const { ids, picks } = room.memory;
    if (type !== "pick" || room.state?.phase !== "pick") return;
    if (!ids.includes(player.id) || !Object.hasOwn(BEATS, data)) return;
    picks[player.id] = data;
    if (Object.keys(picks).length === 2) end(room);
  },

  timer(room) {
    end(room);
  },

  leave(room, player) {
    if (room.state?.phase !== "pick") return;
    end(room, room.memory.ids.find((id) => id !== player.id));
  },
};

// Ko nije izabrao na vreme, gubi
function judge({ ids, picks }) {
  const [a, b] = ids.map((id) => picks[id]);
  if (a === b) return null;
  return !b || BEATS[a] === b ? ids[0] : ids[1];
}

function end(room, winner = judge(room.memory)) {
  const { ids, picks } = room.memory;
  room.clearTimer("late");
  room.setState({ phase: "end", picks, winner });
  room.finish({ winner, players: ids });
}
