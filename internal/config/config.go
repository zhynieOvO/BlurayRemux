package config

import (
	"os"
	"strings"
	"time"
)

type Config struct {
	InputDir          string
	OutputDir         string
	DataDir           string
	ListenAddr        string
	MakeMKVExpireDate *time.Time
	MakeMKVPaidKey    string
}

func Load() (Config, error) {
	cfg := Config{
		InputDir:          getenvDefault("BD_INPUT_DIR", "/bd_input"),
		OutputDir:         getenvDefault("REMUX_OUTPUT_DIR", "/remux"),
		DataDir:           getenvDefault("APP_DATA_DIR", "/app/data"),
		ListenAddr:        getenvDefault("LISTEN_ADDR", ":8080"),
		MakeMKVExpireDate: getenvDate("MAKEMKV_EXPIRE_DATE"),
		MakeMKVPaidKey:    strings.TrimSpace(os.Getenv("MAKEMKV_PAID_KEY")),
	}
	return cfg, nil
}

// HasMakeMKVPaidKey reports whether a non-empty MakeMKV paid key is configured.
func (c Config) HasMakeMKVPaidKey() bool {
	return strings.TrimSpace(c.MakeMKVPaidKey) != ""
}

// EffectiveMakeMKVExpireDate returns nil when a paid key is configured so
// callers skip expire-date checks and host clock adjustments.
func (c Config) EffectiveMakeMKVExpireDate() *time.Time {
	if c.HasMakeMKVPaidKey() {
		return nil
	}
	return c.MakeMKVExpireDate
}

func getenvDefault(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func getenvDate(key string) *time.Time {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return nil
	}
	parsed, err := time.ParseInLocation("2006-01-02", value, time.Local)
	if err != nil {
		return nil
	}
	return &parsed
}
