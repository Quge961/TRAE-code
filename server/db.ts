import { eq, desc, like, and, inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  destinations,
  travelGuides,
  attractions,
  itineraries,
  itineraryItems,
  reviews,
  favorites,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "avatar"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Destinations ============

export async function getDestinations(limit = 12, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(destinations)
    .orderBy(desc(destinations.featured), desc(destinations.rating))
    .limit(limit)
    .offset(offset);
}

export async function getFeaturedDestinations(limit = 6) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(destinations)
    .where(eq(destinations.featured, true))
    .orderBy(desc(destinations.rating))
    .limit(limit);
}

export async function getDestinationsByCategory(category: string, limit = 12) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(destinations)
    .where(eq(destinations.category, category as any))
    .orderBy(desc(destinations.rating))
    .limit(limit);
}

export async function getDestinationBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(destinations)
    .where(eq(destinations.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function searchDestinations(query: string, limit = 12) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(destinations)
    .where(like(destinations.name, `%${query}%`))
    .orderBy(desc(destinations.rating))
    .limit(limit);
}

// ============ Attractions ============

export async function getAttractionsByDestination(destinationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(attractions)
    .where(eq(attractions.destinationId, destinationId))
    .orderBy(desc(attractions.rating));
}

export async function getAttractionById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(attractions)
    .where(eq(attractions.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

// ============ Travel Guides ============

export async function getTravelGuides(limit = 12, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(travelGuides)
    .orderBy(desc(travelGuides.featured), desc(travelGuides.rating))
    .limit(limit)
    .offset(offset);
}

export async function getFeaturedGuides(limit = 6) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(travelGuides)
    .where(eq(travelGuides.featured, true))
    .orderBy(desc(travelGuides.rating))
    .limit(limit);
}

export async function getGuidesByDestination(destinationId: number, limit = 12) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(travelGuides)
    .where(eq(travelGuides.destinationId, destinationId))
    .orderBy(desc(travelGuides.rating))
    .limit(limit);
}

export async function getGuideBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(travelGuides)
    .where(eq(travelGuides.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function searchGuides(query: string, limit = 12) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(travelGuides)
    .where(like(travelGuides.title, `%${query}%`))
    .orderBy(desc(travelGuides.rating))
    .limit(limit);
}

export async function incrementGuideViewCount(guideId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(travelGuides)
    .set({ viewCount: sql`${travelGuides.viewCount} + 1` })
    .where(eq(travelGuides.id, guideId));
}

// ============ Itineraries ============

export async function getUserItineraries(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(itineraries)
    .where(eq(itineraries.userId, userId))
    .orderBy(desc(itineraries.updatedAt));
}

export async function getItineraryById(id: number, userId?: number) {
  const db = await getDb();
  if (!db) return null;

  const conditions = [eq(itineraries.id, id)];
  if (userId) {
    conditions.push(eq(itineraries.userId, userId));
  }

  const result = await db
    .select()
    .from(itineraries)
    .where(and(...(conditions as any)))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getItineraryItems(itineraryId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(itineraryItems)
    .where(eq(itineraryItems.itineraryId, itineraryId))
    .orderBy(itineraryItems.day);
}

// ============ Reviews ============

export async function getDestinationReviews(destinationId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(eq(reviews.destinationId, destinationId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function getGuideReviews(guideId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(eq(reviews.guideId, guideId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

// ============ Favorites ============

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(favorites)
    .where(eq(favorites.userId, userId))
    .orderBy(desc(favorites.createdAt));
}

export async function isFavorited(
  userId: number,
  destinationId?: number,
  guideId?: number,
  attractionId?: number
) {
  const db = await getDb();
  if (!db) return false;

  const conditions = [eq(favorites.userId, userId)];
  if (destinationId) conditions.push(eq(favorites.destinationId, destinationId));
  if (guideId) conditions.push(eq(favorites.guideId, guideId));
  if (attractionId) conditions.push(eq(favorites.attractionId, attractionId));

  const result = await db
    .select()
    .from(favorites)
    .where(and(...(conditions as any)))
    .limit(1);

  return result.length > 0;
}
