package makemkv

import (
	"slices"
	"testing"
)

func TestSanitizeProcessEnvStripsSensitiveCredentialsAndAppliesOverrides(t *testing.T) {
	environ := []string{
		"PATH=/usr/bin",
		"MAKEMKV_PAID_KEY=M-paid-secret",
		"makemkv_paid_key=lowercase-paid-secret",
		"HOME=/root",
		"LANG=C.UTF-8",
	}

	got := SanitizeProcessEnv(environ, "HOME=/config", "EXTRA=value")

	for _, blocked := range []string{
		"MAKEMKV_PAID_KEY=M-paid-secret",
		"makemkv_paid_key=lowercase-paid-secret",
		"HOME=/root",
	} {
		if slices.Contains(got, blocked) {
			t.Fatalf("expected %q to be stripped from env, got %v", blocked, got)
		}
	}

	for _, expected := range []string{
		"PATH=/usr/bin",
		"LANG=C.UTF-8",
		"HOME=/config",
		"EXTRA=value",
	} {
		if !slices.Contains(got, expected) {
			t.Fatalf("expected %q in sanitized env, got %v", expected, got)
		}
	}
}
