package config

import (
	"os"
	"testing"
	"time"
)

func TestLoadDefaults(t *testing.T) {
	t.Setenv("BD_INPUT_DIR", "")
	t.Setenv("REMUX_OUTPUT_DIR", "")
	t.Setenv("APP_DATA_DIR", "")
	t.Setenv("LISTEN_ADDR", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.InputDir != "/bd_input" {
		t.Fatalf("expected default InputDir /bd_input, got %q", cfg.InputDir)
	}
	if cfg.OutputDir != "/remux" {
		t.Fatalf("expected default OutputDir /remux, got %q", cfg.OutputDir)
	}
	if cfg.DataDir != "/app/data" {
		t.Fatalf("expected default DataDir /app/data, got %q", cfg.DataDir)
	}
	if cfg.ListenAddr != ":8080" {
		t.Fatalf("expected default ListenAddr :8080, got %q", cfg.ListenAddr)
	}
}

func TestLoadParsesMakeMKVExpireDate(t *testing.T) {
	t.Setenv("MAKEMKV_EXPIRE_DATE", "2026-04-11")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.MakeMKVExpireDate == nil {
		t.Fatal("expected valid MAKEMKV_EXPIRE_DATE to be parsed")
	}
	if got := cfg.MakeMKVExpireDate.Format("2006-01-02"); got != "2026-04-11" {
		t.Fatalf("expected parsed expire date 2026-04-11, got %s", got)
	}
}

func TestLoadIgnoresInvalidMakeMKVExpireDate(t *testing.T) {
	t.Setenv("MAKEMKV_EXPIRE_DATE", "2026/04/11")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.MakeMKVExpireDate != nil {
		t.Fatalf("expected invalid MAKEMKV_EXPIRE_DATE to be ignored, got %s", cfg.MakeMKVExpireDate.Format(time.RFC3339))
	}
}

func TestLoadDefaultsMakeMKVPaidKeyToEmpty(t *testing.T) {
	t.Setenv("MAKEMKV_PAID_KEY", "")
	if err := os.Unsetenv("MAKEMKV_PAID_KEY"); err != nil {
		t.Fatalf("Unsetenv returned error: %v", err)
	}
	t.Setenv("MAKEMKV_EXPIRE_DATE", "2026-04-11")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.MakeMKVPaidKey != "" {
		t.Fatalf("expected empty MakeMKVPaidKey by default, got %q", cfg.MakeMKVPaidKey)
	}
	if cfg.HasMakeMKVPaidKey() {
		t.Fatal("expected HasMakeMKVPaidKey to be false when MAKEMKV_PAID_KEY is unset")
	}
	effective := cfg.EffectiveMakeMKVExpireDate()
	if effective == nil {
		t.Fatal("expected EffectiveMakeMKVExpireDate to return parsed expire date when paid key is unset")
	}
	if got := effective.Format("2006-01-02"); got != "2026-04-11" {
		t.Fatalf("expected effective expire date 2026-04-11, got %s", got)
	}
}

func TestLoadTrimsMakeMKVPaidKeyAndDisablesEffectiveExpireDate(t *testing.T) {
	t.Setenv("MAKEMKV_PAID_KEY", "  M-paid-key  ")
	t.Setenv("MAKEMKV_EXPIRE_DATE", "2026-04-11")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.MakeMKVPaidKey != "M-paid-key" {
		t.Fatalf("expected trimmed MakeMKVPaidKey M-paid-key, got %q", cfg.MakeMKVPaidKey)
	}
	if !cfg.HasMakeMKVPaidKey() {
		t.Fatal("expected HasMakeMKVPaidKey to be true when MAKEMKV_PAID_KEY is set")
	}
	if cfg.MakeMKVExpireDate == nil {
		t.Fatal("expected MakeMKVExpireDate to remain parsed in config")
	}
	if effective := cfg.EffectiveMakeMKVExpireDate(); effective != nil {
		t.Fatalf("expected EffectiveMakeMKVExpireDate to be nil when paid key is set, got %s", effective.Format(time.RFC3339))
	}
}

func TestLoadTreatsWhitespaceOnlyMakeMKVPaidKeyAsUnset(t *testing.T) {
	t.Setenv("MAKEMKV_PAID_KEY", "   ")
	t.Setenv("MAKEMKV_EXPIRE_DATE", "2026-04-11")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}
	if cfg.MakeMKVPaidKey != "" {
		t.Fatalf("expected whitespace-only MAKEMKV_PAID_KEY to normalize to empty string, got %q", cfg.MakeMKVPaidKey)
	}
	if cfg.HasMakeMKVPaidKey() {
		t.Fatal("expected HasMakeMKVPaidKey to be false for whitespace-only MAKEMKV_PAID_KEY")
	}
	effective := cfg.EffectiveMakeMKVExpireDate()
	if effective == nil || effective.Format("2006-01-02") != "2026-04-11" {
		t.Fatalf("expected EffectiveMakeMKVExpireDate to remain 2026-04-11, got %v", effective)
	}
}
