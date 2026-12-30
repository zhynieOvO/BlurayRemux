package app

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/guowanghushifu/mkv-maker/internal/config"
	"github.com/guowanghushifu/mkv-maker/internal/remux"
)

func TestNewListsISOSourcesWithoutMountSetup(t *testing.T) {
	inputRoot := t.TempDir()
	outputRoot := t.TempDir()
	dataRoot := t.TempDir()

	isoPath := filepath.Join(inputRoot, "Nightcrawler.iso")
	if err := os.WriteFile(isoPath, []byte("iso"), 0o644); err != nil {
		t.Fatal(err)
	}

	app, err := New(config.Config{
		InputDir:  inputRoot,
		OutputDir: outputRoot,
		DataDir:   dataRoot,
	})
	if err != nil {
		t.Fatalf("New returned error: %v", err)
	}
	t.Cleanup(func() {
		_ = app.Close()
	})

	listReq := httptest.NewRequest(http.MethodGet, "/api/sources", nil)
	listRec := httptest.NewRecorder()
	app.Handler.ServeHTTP(listRec, listReq)
	if listRec.Code != http.StatusOK {
		t.Fatalf("expected source list to succeed, got %d", listRec.Code)
	}

	var sources []struct {
		ID   string `json:"id"`
		Type string `json:"type"`
		Path string `json:"path"`
	}
	if err := json.Unmarshal(listRec.Body.Bytes(), &sources); err != nil {
		t.Fatalf("failed to decode source list: %v", err)
	}
	if len(sources) != 1 {
		t.Fatalf("expected one source, got %+v", sources)
	}
	if sources[0].ID != "Nightcrawler.iso" || sources[0].Type != "iso" || sources[0].Path != isoPath {
		t.Fatalf("unexpected ISO source %+v", sources[0])
	}
}

func TestNewEndToEndSourcesIdleJobAndRemovedRoutes(t *testing.T) {
	inputRoot := t.TempDir()
	outputRoot := t.TempDir()
	dataRoot := t.TempDir()

	bdmvRoot := filepath.Join(inputRoot, "2024", "Disc #1")
	if err := os.MkdirAll(filepath.Join(bdmvRoot, "BDMV", "PLAYLIST"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(bdmvRoot, "BDMV", "index.bdmv"), []byte("index"), 0o644); err != nil {
		t.Fatal(err)
	}
	isoPath := filepath.Join(inputRoot, "sub", "Movie #1.iso")
	if err := os.MkdirAll(filepath.Dir(isoPath), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(isoPath, []byte("iso"), 0o644); err != nil {
		t.Fatal(err)
	}

	application, err := New(config.Config{
		InputDir:  inputRoot,
		OutputDir: outputRoot,
		DataDir:   dataRoot,
	})
	if err != nil {
		t.Fatalf("New returned error: %v", err)
	}
	t.Cleanup(func() {
		_ = application.Close()
	})

	// 1. GET /api/sources -> nested BDMV & ISO with relative-path IDs
	sourcesRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(sourcesRec, httptest.NewRequest(http.MethodGet, "/api/sources", nil))
	if sourcesRec.Code != http.StatusOK {
		t.Fatalf("expected 200 on /api/sources, got %d", sourcesRec.Code)
	}
	var sources []struct {
		ID   string `json:"id"`
		Type string `json:"type"`
	}
	if err := json.NewDecoder(sourcesRec.Body).Decode(&sources); err != nil {
		t.Fatal(err)
	}
	gotIDs := map[string]string{}
	for _, s := range sources {
		gotIDs[s.ID] = s.Type
	}
	if gotIDs["2024/Disc #1"] != "bdmv" || gotIDs["sub/Movie #1.iso"] != "iso" {
		t.Fatalf("expected relative-path source IDs, got %+v", gotIDs)
	}

	// 2. GET /api/jobs/current when idle -> 200 {job: null, logChunk: "", nextLogOffset: 0, logReset: true}
	currentRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(currentRec, httptest.NewRequest(http.MethodGet, "/api/jobs/current", nil))
	if currentRec.Code != http.StatusOK {
		t.Fatalf("expected 200 on idle /api/jobs/current, got %d", currentRec.Code)
	}
	var snapshot remux.CurrentSnapshot
	if err := json.NewDecoder(currentRec.Body).Decode(&snapshot); err != nil {
		t.Fatal(err)
	}
	if snapshot.Job != nil || snapshot.LogChunk != "" || snapshot.NextLogOffset != 0 || !snapshot.LogReset {
		t.Fatalf("unexpected idle snapshot %+v", snapshot)
	}

	// 3. Removed legacy and auth endpoints return 404/405
	for _, tc := range []struct {
		method string
		path   string
	}{
		{http.MethodPost, "/api/login"},
		{http.MethodGet, "/api/session"},
		{http.MethodPost, "/api/logout"},
		{http.MethodGet, "/api/config"},
		{http.MethodPost, "/api/sources/scan"},
		{http.MethodPost, "/api/sources/disc-1/resolve"},
		{http.MethodPost, "/api/drafts/preview-filename"},
		{http.MethodGet, "/api/jobs/current/log"},
	} {
		rec := httptest.NewRecorder()
		application.Handler.ServeHTTP(rec, httptest.NewRequest(tc.method, tc.path, nil))
		if rec.Code != http.StatusNotFound && rec.Code != http.StatusMethodNotAllowed {
			t.Fatalf("expected removed %s %s to return 404 or 405, got %d", tc.method, tc.path, rec.Code)
		}
	}
}

func withJSONBody(req *http.Request, body string) *http.Request {
	req.Header.Set("Content-Type", "application/json")
	req.Body = io.NopCloser(strings.NewReader(body))
	return req
}

func TestNewDisablesMakeMKVDateOverrideWhenPaidKeyIsSet(t *testing.T) {
	expireDate := time.Date(2026, 4, 11, 0, 0, 0, 0, time.UTC)
	application, err := New(config.Config{
		InputDir:          t.TempDir(),
		OutputDir:         t.TempDir(),
		DataDir:           t.TempDir(),
		MakeMKVExpireDate: &expireDate,
		MakeMKVPaidKey:    "M-paid-key",
	})
	if err != nil {
		t.Fatalf("New returned error: %v", err)
	}
	t.Cleanup(func() {
		_ = application.Close()
	})

	if application.playlistInspector.ExpireDate != nil {
		t.Fatalf("expected playlist inspector ExpireDate to be nil when paid key is set, got %v", application.playlistInspector.ExpireDate)
	}
	if got := application.remuxManager.MakeMKVExpireDate(); got != nil {
		t.Fatalf("expected remux manager MakeMKVExpireDate to be nil when paid key is set, got %v", got)
	}
}

func TestNewKeepsMakeMKVDateOverrideWhenPaidKeyIsUnset(t *testing.T) {
	expireDate := time.Date(2026, 4, 11, 0, 0, 0, 0, time.UTC)
	application, err := New(config.Config{
		InputDir:          t.TempDir(),
		OutputDir:         t.TempDir(),
		DataDir:           t.TempDir(),
		MakeMKVExpireDate: &expireDate,
	})
	if err != nil {
		t.Fatalf("New returned error: %v", err)
	}
	t.Cleanup(func() {
		_ = application.Close()
	})

	if application.playlistInspector.ExpireDate == nil || !application.playlistInspector.ExpireDate.Equal(expireDate) {
		t.Fatalf("expected playlist inspector ExpireDate %v, got %v", expireDate, application.playlistInspector.ExpireDate)
	}
	if got := application.remuxManager.MakeMKVExpireDate(); got == nil || !got.Equal(expireDate) {
		t.Fatalf("expected remux manager MakeMKVExpireDate %v, got %v", expireDate, got)
	}
}

func TestAppSecurityHardeningAndResolveMutualExclusion(t *testing.T) {
	inputRoot := t.TempDir()
	outputRoot := t.TempDir()
	dataRoot := t.TempDir()

	isoPath := filepath.Join(inputRoot, "Movie.iso")
	if err := os.WriteFile(isoPath, []byte("iso"), 0o644); err != nil {
		t.Fatal(err)
	}

	application, err := New(config.Config{
		InputDir:  inputRoot,
		OutputDir: outputRoot,
		DataDir:   dataRoot,
	})
	if err != nil {
		t.Fatalf("New returned error: %v", err)
	}
	t.Cleanup(func() {
		_ = application.Close()
	})

	// 1. Security headers present on /api/sources.
	sourcesRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(sourcesRec, httptest.NewRequest(http.MethodGet, "/api/sources", nil))
	if sourcesRec.Header().Get("X-Frame-Options") != "DENY" || sourcesRec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("expected security headers on /api/sources, got %v", sourcesRec.Header())
	}

	// 2. Cross-origin POST is rejected with 403.
	csrfReq := withJSONBody(httptest.NewRequest(http.MethodPost, "/api/jobs/current/stop", nil), `{}`)
	csrfReq.Host = "192.168.1.10:8080"
	csrfReq.Header.Set("Origin", "http://192.168.1.10:9000")
	csrfRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(csrfRec, csrfReq)
	if csrfRec.Code != http.StatusForbidden {
		t.Fatalf("expected cross-origin POST to fail with 403, got %d", csrfRec.Code)
	}

	// 3. Active resolve slot on wired remuxManager rejects concurrent /api/sources/resolve and /api/jobs.
	releaseResolve, err := application.remuxManager.BeginResolve()
	if err != nil {
		t.Fatalf("BeginResolve failed: %v", err)
	}
	defer releaseResolve()

	resolveReq := withJSONBody(httptest.NewRequest(http.MethodPost, "/api/sources/resolve", nil), `{"sourceId":"Movie.iso","rawText":"PLAYLIST REPORT:\nName: 00800.MPLS"}`)
	resolveRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(resolveRec, resolveReq)
	if resolveRec.Code != http.StatusConflict {
		t.Fatalf("expected 409 on /api/sources/resolve during active resolve, got %d: %s", resolveRec.Code, resolveRec.Body.String())
	}

	jobReq := withJSONBody(httptest.NewRequest(http.MethodPost, "/api/jobs", nil), `{"sourceId":"Movie.iso","playlistName":"00800.MPLS","outputFilename":"Movie.mkv","video":{"name":"Main Video","codec":"HEVC","resolution":"2160p"}}`)
	jobRec := httptest.NewRecorder()
	application.Handler.ServeHTTP(jobRec, jobReq)
	if jobRec.Code != http.StatusConflict {
		t.Fatalf("expected 409 on /api/jobs during active resolve, got %d: %s", jobRec.Code, jobRec.Body.String())
	}
}
