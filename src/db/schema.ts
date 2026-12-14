import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  date,
} from "drizzle-orm/pg-core";

export type AnswerValue = {
  /** xal (0..max) */
  v: number;
  /** səs xətasının növü və s. */
  t?: string;
  /** əlavə məlumat (məs. oxu sürəti) */
  m?: Record<string, number | string>;
};

export type AnswerMap = Record<string, AnswerValue>;
/** orofasial müayinə: sahə id -> seçilmiş variant id-ləri */
export type OroMap = Record<string, string[]>;

export const children = pgTable("children", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  birthDate: date("birth_date").notNull(),
  gender: text("gender").notNull().default("oğlan"),
  parentName: text("parent_name"),
  phone: text("phone"),
  school: text("school"),
  grade: text("grade"),
  language: text("language").notNull().default("Azərbaycan dili"),
  history: text("history"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  childId: integer("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  examiner: text("examiner"),
  domains: jsonb("domains").$type<string[]>().notNull().default([]),
  answers: jsonb("answers").$type<AnswerMap>().notNull().default({}),
  oro: jsonb("oro").$type<OroMap>().notNull().default({}),
  oroNotes: text("oro_notes"),
  notes: text("notes"),
  ageMonths: integer("age_months").notNull().default(0),
  status: text("status").notNull().default("in_progress"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});
