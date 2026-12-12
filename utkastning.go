package main

// Utkastningen (docs/missbruk.md, steg 4): spelledaren kan kasta ut en
// vandrare i lobbyn och i slutet, under Vid porten på värdsidan. Den som
// kastas ut kommer tillbaka till salen och kommer inte in i samma torn igen
// förrän nästa vandring har börjat (setPhase i rosterna.go). Tornet känner
// igen hen på adressen (addrOf i host.go): i molnet en hash som
// tornväktaren räknar fram, så att tornet aldrig ser adressen själv.

import "time"

// kickClose är hur länge sidan får på sig att ta emot beskedet innan
// förbindelsen stängs.
const kickClose = 500 * time.Millisecond

// isBanned är sant när spelledaren har kastat ut den som ansluter.
func (g *Game) isBanned(c *Client) bool {
	return c.addr != "" && g.banned[c.addr]
}

// canKick är sant när spelledaren kan kasta ut vandraren: en människa som
// är ansluten, inte spelledarens egen, i lobbyn eller slutet.
func (g *Game) canKick(p *Player) bool {
	return p != nil && p.bot == nil && p.client != nil && !p.vard &&
		(g.phase == phaseLobby || g.phase == phaseEnd)
}

// Kick kastar ut vandraren på platsen slot.
func (g *Game) Kick(slot int) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	if slot < 0 || slot >= len(g.players) || !g.canKick(g.players[slot]) {
		return false
	}
	p := g.players[slot]
	c := p.client
	if c.addr != "" {
		if g.banned == nil {
			g.banned = map[string]bool{}
		}
		g.banned[c.addr] = true
	}
	g.send(c, logMsg{T: "utkastad", Text: g.data.Text("utkastad")})
	g.logOthers(p, g.data.Text("utkastad_andra", "namn", p.Name), "dim")
	// Förbindelsen stängs strax, och Leave tar bort vandraren som när
	// någon går.
	if conn := c.conn; conn != nil {
		time.AfterFunc(kickClose, func() { conn.Close() })
	}
	return true
}
