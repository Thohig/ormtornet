package main

import (
	"os/exec"
	"testing"
)

// Felet efter Starta ett nytt torn står kvar i salen när den ritas om
// varje sekund (web/salen.js). Provet är skrivet för node
// (verktyg/salen.prov.mjs) och hoppas över där node saknas.
func TestSalenKeepsStartError(t *testing.T) {
	node, err := exec.LookPath("node")
	if err != nil {
		t.Skip("node finns inte")
	}
	if out, err := exec.Command(node, "verktyg/salen.prov.mjs").CombinedOutput(); err != nil {
		t.Fatalf("%v\n%s", err, out)
	}
}
