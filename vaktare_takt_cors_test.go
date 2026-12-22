package main

import (
	"net/http"
	"testing"
)

// Ett 429 från takten har huvudet för sidan, så att webbläsaren får läsa
// svaret och sidan kan säga "för många försök" i stället för att tornen
// inte svarar.
func TestVaktareRateLimitHasCORS(t *testing.T) {
	_, srv := testVaktare(t, vaktareConfig{ReqPerSec: 1, ReqBurst: 1})
	for i := range 2 {
		req, _ := http.NewRequest("GET", srv.URL+"/ormtornet/torn", nil)
		req.Header.Set("Origin", testOrigin)
		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		resp.Body.Close()
		want := http.StatusOK
		if i == 1 {
			want = http.StatusTooManyRequests
		}
		if resp.StatusCode != want {
			t.Fatalf("svar %d: %d, väntade %d", i+1, resp.StatusCode, want)
		}
		if got := resp.Header.Get("Access-Control-Allow-Origin"); got != testOrigin {
			t.Errorf("svar %d (%d): Access-Control-Allow-Origin=%q", i+1, resp.StatusCode, got)
		}
	}
	// En främmande sida får det fortfarande inte.
	req, _ := http.NewRequest("GET", srv.URL+"/ormtornet/torn", nil)
	req.Header.Set("Origin", "https://exempel.test")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	resp.Body.Close()
	if got := resp.Header.Get("Access-Control-Allow-Origin"); got != "" {
		t.Errorf("en främmande sida fick huvudet: %q", got)
	}
}
