package main

import (
	"embed"
	"flag"
	"log"
	"net/http"
	"time"
)

//go:embed index.html *.js style.css assets/*.webp
var assets embed.FS

func main() {
	addr := flag.String("addr", "127.0.0.1:8080", "HTTP bind address")
	flag.Parse()
	server := &http.Server{Addr: *addr, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", 405)
			return
		}
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-cache")
		p := r.URL.Path
		if p == "/" {
			p = "/index.html"
		}
		switch p {
		case "/index.html", "/game.js", "/style.css", "/private.js", "/assets/home-art.webp", "/assets/home-leaves.webp", "/assets/world-tree.webp", "/assets/hero.webp", "/assets/hero-portrait.webp", "/assets/forest-clearing.webp", "/assets/victory.webp":
			http.ServeFileFS(w, r, assets, p[1:])
		default:
			http.NotFound(w, r)
		}
	}), ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second}
	log.Printf("Distributed Quest: http://%s", *addr)
	log.Fatal(server.ListenAndServe())
}
