CREATE TABLE "app"."items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"category" varchar(50) NOT NULL,
	"note" varchar(500),
	"borrower_name" varchar(100),
	"due_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_loan_complete" CHECK (("app"."items"."borrower_name" IS NULL) = ("app"."items"."due_date" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "app"."items" ADD CONSTRAINT "items_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "app"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_items_account_id_created_at" ON "app"."items" USING btree ("account_id","created_at");