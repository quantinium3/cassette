ALTER TABLE "now_playing" ADD COLUMN "album" text;--> statement-breakpoint
ALTER TABLE "now_playing" ADD COLUMN "album_artist" text;--> statement-breakpoint
ALTER TABLE "now_playing" ADD COLUMN "origin_url" text;--> statement-breakpoint
ALTER TABLE "now_playing" ADD COLUMN "unique_id" text;--> statement-breakpoint
ALTER TABLE "now_playing" ADD COLUMN "source" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "album_artist" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "unique_id" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "source" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "track_url" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "artist_url" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "album_url" text;--> statement-breakpoint
ALTER TABLE "scrobble" ADD COLUMN "is_podcast" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "scrobble_artist_index" ON "scrobble" USING btree ("artist");