import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getDestinations,
  getFeaturedDestinations,
  getDestinationsByCategory,
  getDestinationBySlug,
  searchDestinations,
  getAttractionsByDestination,
  getAttractionById,
  getTravelGuides,
  getFeaturedGuides,
  getGuidesByDestination,
  getGuideBySlug,
  searchGuides,
  incrementGuideViewCount,
  getUserItineraries,
  getItineraryById,
  getItineraryItems,
  getDestinationReviews,
  getGuideReviews,
  getUserFavorites,
  isFavorited,
  getDb,
} from "./db";
import { itineraries, itineraryItems, reviews, favorites } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ AI Chat ============
  chat: router({
    travelAssistant: publicProcedure
      .input(
        z.object({
          message: z.string(),
          context: z.enum(["destination", "guide", "planning", "general"]).default("general"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const systemPrompt = `你是一个专业的旅行助手。你可以帮助用户：
- 推荐旅游目的地和景点
- 提供旅行建议和行程规划
- 解答签证、住宿、美食等旅行相关问题
- 提供预算规划建议

请用中文回答，提供实用的建议。`;

          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: input.message },
            ],
          });

          const content = response.choices[0]?.message?.content || "我正在思考您的问题...";

          return {
            success: true,
            response: content,
          };
        } catch (error) {
          console.error("LLM error:", error);
          return {
            success: false,
            response: "抱歉，我遇到了一些问题。请稍后重试。",
          };
        }
      }),
  }),

  // ============ Destinations ============
  destinations: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().default(12),
          offset: z.number().default(0),
        })
      )
      .query(({ input }) => getDestinations(input.limit, input.offset)),

    featured: publicProcedure
      .input(
        z.object({
          limit: z.number().default(6),
        })
      )
      .query(({ input }) => getFeaturedDestinations(input.limit)),

    byCategory: publicProcedure
      .input(
        z.object({
          category: z.enum(["beach", "mountain", "city", "culture", "adventure", "nature"]),
          limit: z.number().default(12),
        })
      )
      .query(({ input }) => getDestinationsByCategory(input.category, input.limit)),

    detail: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => getDestinationBySlug(input.slug)),

    search: publicProcedure
      .input(z.object({ query: z.string(), limit: z.number().default(12) }))
      .query(({ input }) => searchDestinations(input.query, input.limit)),
  }),

  // ============ Attractions ============
  attractions: router({
    byDestination: publicProcedure
      .input(z.object({ destinationId: z.number() }))
      .query(({ input }) => getAttractionsByDestination(input.destinationId)),

    detail: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getAttractionById(input.id)),
  }),

  // ============ Travel Guides ============
  guides: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().default(12),
          offset: z.number().default(0),
        })
      )
      .query(({ input }) => getTravelGuides(input.limit, input.offset)),

    featured: publicProcedure
      .input(z.object({ limit: z.number().default(6) }))
      .query(({ input }) => getFeaturedGuides(input.limit)),

    byDestination: publicProcedure
      .input(
        z.object({
          destinationId: z.number(),
          limit: z.number().default(12),
        })
      )
      .query(({ input }) => getGuidesByDestination(input.destinationId, input.limit)),

    detail: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const guide = await getGuideBySlug(input.slug);
        if (guide) {
          await incrementGuideViewCount(guide.id);
        }
        return guide;
      }),

    search: publicProcedure
      .input(z.object({ query: z.string(), limit: z.number().default(12) }))
      .query(({ input }) => searchGuides(input.query, input.limit)),
  }),

  // ============ Itineraries ============
  itineraries: router({
    list: protectedProcedure.query(({ ctx }) => getUserItineraries(ctx.user.id)),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
          destinations: z.array(z.number()).default([]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(itineraries).values({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          startDate: input.startDate,
          endDate: input.endDate,
          destinations: input.destinations,
          status: "draft",
        });

        return { id: result[0].insertId };
      }),

    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => getItineraryById(input.id, ctx.user.id)),

    items: protectedProcedure
      .input(z.object({ itineraryId: z.number() }))
      .query(async ({ ctx, input }) => {
        const itinerary = await getItineraryById(input.itineraryId, ctx.user.id);
        if (!itinerary) throw new Error("Itinerary not found");
        return getItineraryItems(input.itineraryId);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
          status: z.enum(["draft", "planning", "completed"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const itinerary = await getItineraryById(input.id, ctx.user.id);
        if (!itinerary) throw new Error("Itinerary not found");

        const updateData: Record<string, any> = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.startDate !== undefined) updateData.startDate = input.startDate;
        if (input.endDate !== undefined) updateData.endDate = input.endDate;
        if (input.status !== undefined) updateData.status = input.status;

        await db.update(itineraries).set(updateData).where(eq(itineraries.id, input.id));

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const itinerary = await getItineraryById(input.id, ctx.user.id);
        if (!itinerary) throw new Error("Itinerary not found");

        await db.delete(itineraries).where(eq(itineraries.id, input.id));

        return { success: true };
      }),

    addItem: protectedProcedure
      .input(
        z.object({
          itineraryId: z.number(),
          day: z.number(),
          title: z.string(),
          description: z.string().optional(),
          destinationId: z.number().optional(),
          attractionId: z.number().optional(),
          startTime: z.string().optional(),
          endTime: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const itinerary = await getItineraryById(input.itineraryId, ctx.user.id);
        if (!itinerary) throw new Error("Itinerary not found");

        const result = await db.insert(itineraryItems).values({
          itineraryId: input.itineraryId,
          day: input.day,
          title: input.title,
          description: input.description,
          destinationId: input.destinationId,
          attractionId: input.attractionId,
          startTime: input.startTime,
          endTime: input.endTime,
          notes: input.notes,
        });

        return { id: result[0].insertId };
      }),

    removeItem: protectedProcedure
      .input(z.object({ itemId: z.number(), itineraryId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const itinerary = await getItineraryById(input.itineraryId, ctx.user.id);
        if (!itinerary) throw new Error("Itinerary not found");

        await db.delete(itineraryItems).where(eq(itineraryItems.id, input.itemId));

        return { success: true };
      }),
  }),

  // ============ Reviews ============
  reviews: router({
    destinationReviews: publicProcedure
      .input(z.object({ destinationId: z.number(), limit: z.number().default(10) }))
      .query(({ input }) => getDestinationReviews(input.destinationId, input.limit)),

    guideReviews: publicProcedure
      .input(z.object({ guideId: z.number(), limit: z.number().default(10) }))
      .query(({ input }) => getGuideReviews(input.guideId, input.limit)),

    create: protectedProcedure
      .input(
        z.object({
          destinationId: z.number().optional(),
          guideId: z.number().optional(),
          rating: z.number().min(1).max(5),
          title: z.string().optional(),
          content: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(reviews).values({
          userId: ctx.user.id,
          destinationId: input.destinationId,
          guideId: input.guideId,
          rating: input.rating,
          title: input.title,
          content: input.content,
        });

        return { id: result[0].insertId };
      }),
  }),

  // ============ Favorites ============
  favorites: router({
    list: protectedProcedure.query(({ ctx }) => getUserFavorites(ctx.user.id)),

    isFavorited: protectedProcedure
      .input(
        z.object({
          destinationId: z.number().optional(),
          guideId: z.number().optional(),
          attractionId: z.number().optional(),
        })
      )
      .query(({ ctx, input }) =>
        isFavorited(ctx.user.id, input.destinationId, input.guideId, input.attractionId)
      ),

    add: protectedProcedure
      .input(
        z.object({
          destinationId: z.number().optional(),
          guideId: z.number().optional(),
          attractionId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const result = await db.insert(favorites).values({
          userId: ctx.user.id,
          destinationId: input.destinationId,
          guideId: input.guideId,
          attractionId: input.attractionId,
        });

        return { id: result[0].insertId };
      }),

    remove: protectedProcedure
      .input(
        z.object({
          destinationId: z.number().optional(),
          guideId: z.number().optional(),
          attractionId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const conditions = [eq(favorites.userId, ctx.user.id)];
        if (input.destinationId) conditions.push(eq(favorites.destinationId, input.destinationId));
        if (input.guideId) conditions.push(eq(favorites.guideId, input.guideId));
        if (input.attractionId) conditions.push(eq(favorites.attractionId, input.attractionId));

        await db
          .delete(favorites)
          .where(
            conditions.length > 1
              ? and(...(conditions as any))
              : conditions[0]
          );

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
