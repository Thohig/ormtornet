package main

// Tornets version och protokoll (docs/server.md, Versioner).
//
// version är början av commiten, inbyggd vid bygget med
// -ldflags "-X main.version=<commit>" (verktyg/bygg-sida.sh och
// utläggningen till servern). Utan den står det "utveckling".
//
// protocol räknas upp bara när sidorna och tornet slutar förstå varandra:
// ett meddelande som byter form eller en ny väg som sidorna kräver. Samma
// protokoll fungerar även när commiten skiljer.

var version = "utveckling"

const protocol = 2 // 2: utan loggen (docs/utan-loggen.md)

// versionMsg är det första tornet skickar till en ny anslutning på /ws.
func versionMsg() map[string]any {
	return map[string]any{"t": "version", "version": version, "protokoll": protocol}
}
