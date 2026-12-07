CREATE TABLE "now_playing" (
	"id" text PRIMARY KEY DEFAULT 'current' NOT NULL,
	"track" text NOT NULL,
	"artist" text NOT NULL,
	"track_art" text,
	"duration" integer,
	"is_playing" boolean NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scrobble" (
	"id" text PRIMARY KEY NOT NULL,
	"track" text NOT NULL,
	"artist" text NOT NULL,
	"album" text,
	"duration" integer,
	"track_art" text,
	"origin_url" text,
	"started_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "scrobble_started_at_artist_track_unique" UNIQUE("started_at","artist","track")
);
