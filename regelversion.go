package main

// Reglernas version (`version` och `versioner` under `regler` i
// data/fallor.json). Den räknas upp för hand när reglerna ändras
// väsentligt, så att annalerna kan märka rekord som gjordes med äldre
// regler och efter en tid dölja dem (vaktare_annaler.go, docs/niva4.md,
// Annalerna).

import (
	"errors"
	"fmt"
	"time"
)

// checkRuleVersions säger om versionerna står i ordning, med ett giltigt
// datum, och om den gällande versionen är den sista.
func checkRuleVersions(r Rules) error {
	if len(r.Versioner) == 0 {
		return errors.New("regler: versioner saknas")
	}
	var prev time.Time
	for i, v := range r.Versioner {
		t, err := time.Parse(time.DateOnly, v.Fran)
		if err != nil {
			return fmt.Errorf("regler: version %d: fran %q är inget datum", v.Nr, v.Fran)
		}
		if i > 0 && (v.Nr <= r.Versioner[i-1].Nr || !t.After(prev)) {
			return fmt.Errorf("regler: version %d står inte i ordning", v.Nr)
		}
		prev = t
	}
	if last := r.Versioner[len(r.Versioner)-1].Nr; r.Version != last {
		return fmt.Errorf("regler: version är %d men den sista i versioner är %d", r.Version, last)
	}
	if r.AldreDagar <= 0 {
		return errors.New("regler: aldre_regler_dagar ska vara mer än 0")
	}
	return nil
}

// ruleStart är när versionen v började, midnatt i Sverige.
func ruleStart(v RuleVersion) time.Time {
	loc, err := time.LoadLocation("Europe/Stockholm")
	if err != nil {
		loc = time.UTC
	}
	t, _ := time.ParseInLocation(time.DateOnly, v.Fran, loc)
	return t
}

// ruleVersionAt är versionen som gällde vid tiden t, för de utfall som
// skrevs innan de bar sin version. Före den första gäller den första.
func ruleVersionAt(r Rules, t time.Time) int {
	if len(r.Versioner) == 0 {
		return r.Version
	}
	nr := r.Versioner[0].Nr
	for _, v := range r.Versioner {
		if !t.Before(ruleStart(v)) {
			nr = v.Nr
		}
	}
	return nr
}

// ruleReplaced är när versionen nr ersattes av nästa, eller nollan om den
// gäller än.
func ruleReplaced(r Rules, nr int) time.Time {
	for _, v := range r.Versioner {
		if v.Nr > nr {
			return ruleStart(v)
		}
	}
	return time.Time{}
}
