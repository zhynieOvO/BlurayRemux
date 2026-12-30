package httpapi

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/guowanghushifu/mkv-maker/internal/http/apierror"
	"github.com/guowanghushifu/mkv-maker/internal/http/middleware"
)

type Dependencies struct {
	SourcesList     http.HandlerFunc
	SourcesResolve  http.HandlerFunc
	SourcesDelete   http.HandlerFunc
	JobsCreate      http.HandlerFunc
	JobsCurrent     http.HandlerFunc
	JobsCurrentStop http.HandlerFunc
}

func NewRouter(deps Dependencies) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.SecurityHeaders)

	cop := http.NewCrossOriginProtection()
	cop.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		apierror.Write(w, http.StatusForbidden, "cross_origin_forbidden", "cross-origin request rejected")
	}))
	r.Use(cop.Handler)

	r.Get("/api/sources", deps.SourcesList)
	r.Delete("/api/sources", deps.SourcesDelete)
	r.Post("/api/sources/resolve", deps.SourcesResolve)
	r.Post("/api/jobs", deps.JobsCreate)
	r.Get("/api/jobs/current", deps.JobsCurrent)
	r.Post("/api/jobs/current/stop", deps.JobsCurrentStop)

	return r
}
