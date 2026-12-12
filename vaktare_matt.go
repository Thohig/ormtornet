//go:build !js

package main

// Mätningen av tornen för /ormtornet/halsa?detaljer (docs/server.md, Prova
// lokalt): minnet (RSS) och processortiden för varje torn och för
// tornväktaren själv. Den används av verktyg/molnprov.mjs.

import (
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"strconv"
	"strings"
	"time"
)

// procStats är en process minne och processortid.
type procStats struct {
	RSSKB int64   `json:"rss_kb"`
	CPU   float64 `json:"cpu_s"`
}

// measure läser minnet och processortiden för processen pid. På Linux står
// de i /proc, annars frågas ps.
func measure(pid int) (procStats, bool) {
	if runtime.GOOS == "linux" {
		return measureProc(pid)
	}
	out, err := exec.Command("ps", "-o", "rss=,time=", "-p", strconv.Itoa(pid)).Output()
	if err != nil {
		return procStats{}, false
	}
	f := strings.Fields(string(out))
	if len(f) != 2 {
		return procStats{}, false
	}
	rss, err := strconv.ParseInt(f[0], 10, 64)
	if err != nil {
		return procStats{}, false
	}
	cpu, ok := parseCPUTime(f[1])
	return procStats{RSSKB: rss, CPU: cpu}, ok
}

// measureProc läser /proc/<pid>/status och /proc/<pid>/stat.
func measureProc(pid int) (procStats, bool) {
	dir := "/proc/" + strconv.Itoa(pid) + "/"
	status, err := os.ReadFile(dir + "status")
	if err != nil {
		return procStats{}, false
	}
	var s procStats
	for line := range strings.Lines(string(status)) {
		if rest, ok := strings.CutPrefix(line, "VmRSS:"); ok {
			f := strings.Fields(rest)
			if len(f) > 0 {
				s.RSSKB, _ = strconv.ParseInt(f[0], 10, 64)
			}
		}
	}
	stat, err := os.ReadFile(dir + "stat")
	if err != nil {
		return s, false
	}
	// Fälten efter namnet, som står inom parentes och kan ha mellanslag.
	i := strings.LastIndexByte(string(stat), ')')
	if i < 0 {
		return s, false
	}
	f := strings.Fields(string(stat)[i+1:])
	if len(f) < 13 {
		return s, false
	}
	utime, _ := strconv.ParseFloat(f[11], 64)
	stime, _ := strconv.ParseFloat(f[12], 64)
	s.CPU = (utime + stime) / 100 // klockslag; 100 per sekund på Linux
	return s, true
}

// parseCPUTime läser tiden från ps: [[dd-]hh:]mm:ss[.cc].
func parseCPUTime(s string) (float64, bool) {
	days := 0.0
	if d, rest, ok := strings.Cut(s, "-"); ok {
		n, err := strconv.ParseFloat(d, 64)
		if err != nil {
			return 0, false
		}
		days, s = n, rest
	}
	total := 0.0
	for part := range strings.SplitSeq(s, ":") {
		n, err := strconv.ParseFloat(part, 64)
		if err != nil {
			return 0, false
		}
		total = total*60 + n
	}
	return days*86400 + total, true
}

// fromThisMachine är sant för en förfrågan direkt från den här datorn, inte
// genom Caddy (som alltid sätter X-Forwarded-For).
func fromThisMachine(r *http.Request) bool {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return false
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback() && r.Header.Get("X-Forwarded-For") == ""
}

// towerDetail är ett torn i detaljerna, utan kod och nycklar.
type towerDetail struct {
	PID     int     `json:"pid"`
	Version string  `json:"version"`
	Minuter float64 `json:"minuter"`
	Forbind int     `json:"forbindelser"`
	Matt    bool    `json:"matt"`
	RSSKB   int64   `json:"rss_kb"`
	CPU     float64 `json:"cpu_s"`
}

// details mäter tornväktaren och alla torn.
func (v *vaktare) details() map[string]any {
	v.mu.Lock()
	list := make([]towerDetail, 0, len(v.towers))
	for _, t := range v.towers {
		list = append(list, towerDetail{PID: t.pid, Version: t.version,
			Minuter: time.Since(t.started).Minutes(), Forbind: t.conns})
	}
	v.mu.Unlock()
	for i := range list {
		s, ok := measure(list[i].PID)
		list[i].Matt, list[i].RSSKB, list[i].CPU = ok, s.RSSKB, s.CPU
	}
	self, _ := measure(os.Getpid())
	return map[string]any{"tornen": list, "vaktaren": self}
}
