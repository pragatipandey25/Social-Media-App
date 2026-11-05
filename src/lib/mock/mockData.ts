export interface MockUserDoc {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  $collectionId: string;
  $databaseId: string;
  $permissions: string[];
  accountId: string;
  name: string;
  username: string;
  email: string;
  password?: string;
  imageUrl: string;
  bio: string;
  imageId: string;
}

export interface MockPostDoc {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  $collectionId: string;
  $databaseId: string;
  $permissions: string[];
  caption: string;
  imageUrl: string;
  imageId: string;
  location: string;
  tags: string[];
  creator: any;
  likes: string[];
}

export interface MockSaveDoc {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  $collectionId: string;
  $databaseId: string;
  $permissions: string[];
  user: string;
  post: any;
}

export const INITIAL_MOCK_USERS: MockUserDoc[] = [
  {
    $id: "user_demo",
    $createdAt: "2026-10-20T10:00:00.000Z",
    $updatedAt: "2026-10-20T10:00:00.000Z",
    $collectionId: "users",
    $databaseId: "main",
    $permissions: [],
    accountId: "acc_demo",
    name: "Demo Explorer",
    username: "demouser",
    email: "demo@snapgram.com",
    password: "demo123456",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    bio: "Welcome to Snapgram! ✨ Exploring visual stories, photography & creative design.",
    imageId: "img_demo",
  },
  {
    $id: "user_alex",
    $createdAt: "2026-10-18T08:30:00.000Z",
    $updatedAt: "2026-10-18T08:30:00.000Z",
    $collectionId: "users",
    $databaseId: "main",
    $permissions: [],
    accountId: "acc_alex",
    name: "Alex Rivera",
    username: "alexrivera",
    email: "alex@snapgram.com",
    password: "password123",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    bio: "Travel photographer & visual storyteller 📸 Chasing neon nights in Tokyo & alpine glow.",
    imageId: "img_alex",
  },
  {
    $id: "user_sarah",
    $createdAt: "2026-10-15T12:00:00.000Z",
    $updatedAt: "2026-10-15T12:00:00.000Z",
    $collectionId: "users",
    $databaseId: "main",
    $permissions: [],
    accountId: "acc_sarah",
    name: "Sarah Chen",
    username: "sarah_creative",
    email: "sarah@snapgram.com",
    password: "password123",
    imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    bio: "Product designer & digital artist 🎨 Minimal interfaces, typography & botanical sketches.",
    imageId: "img_sarah",
  },
  {
    $id: "user_marcus",
    $createdAt: "2026-10-12T15:20:00.000Z",
    $updatedAt: "2026-10-12T15:20:00.000Z",
    $collectionId: "users",
    $databaseId: "main",
    $permissions: [],
    accountId: "acc_marcus",
    name: "Marcus Johnson",
    username: "marcus_dev",
    email: "marcus@snapgram.com",
    password: "password123",
    imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    bio: "Full-stack engineer & specialty coffee devotee ☕️ Building scalable web systems.",
    imageId: "img_marcus",
  },
  {
    $id: "user_elena",
    $createdAt: "2026-10-10T09:10:00.000Z",
    $updatedAt: "2026-10-10T09:10:00.000Z",
    $collectionId: "users",
    $databaseId: "main",
    $permissions: [],
    accountId: "acc_elena",
    name: "Elena Rostova",
    username: "elena_adventures",
    email: "elena@snapgram.com",
    password: "password123",
    imageUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
    bio: "Mountaineer & backcountry guide 🏔️🌲 High peaks, glacial lakes, and outdoor wanderlust.",
    imageId: "img_elena",
  },
];

export const INITIAL_MOCK_POSTS: MockPostDoc[] = [
  {
    $id: "post_1",
    $createdAt: "2026-11-04T07:15:00.000Z",
    $updatedAt: "2026-11-04T07:15:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "First light hitting the peaks at 3,200m! The freezing alpine ascent was tough, but standing above the cloud inversion made every step pure magic 🏔️✨",
    location: "Banff National Park, Canada",
    tags: ["mountains", "adventure", "sunrise", "nature"],
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_1",
    creator: "user_elena",
    likes: ["user_alex", "user_sarah", "user_marcus", "user_demo"],
  },
  {
    $id: "post_2",
    $createdAt: "2026-11-03T14:30:00.000Z",
    $updatedAt: "2026-11-03T14:30:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Exploring minimal architectural forms in the Nordic morning mist. Clean geometry and brutalist harmony 🏛️",
    location: "Copenhagen, Denmark",
    tags: ["architecture", "minimalism", "design", "denmark"],
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_2",
    creator: "user_sarah",
    likes: ["user_alex", "user_marcus"],
  },
  {
    $id: "post_3",
    $createdAt: "2026-11-02T19:45:00.000Z",
    $updatedAt: "2026-11-02T19:45:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Rainy night reflections in the alleyways of Shinjuku. Tokyo's neon glow always brings endless inspiration 🌧️🇯🇵",
    location: "Tokyo, Japan",
    tags: ["tokyo", "streetphotography", "citylights", "japan"],
    imageUrl: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_3",
    creator: "user_alex",
    likes: ["user_sarah", "user_elena", "user_demo"],
  },
  {
    $id: "post_4",
    $createdAt: "2026-11-01T10:10:00.000Z",
    $updatedAt: "2026-11-01T10:10:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Sunday morning pour-over ritual before diving deep into TypeScript and system architecture. Notes of bergamot and blueberry ☕️",
    location: "San Francisco, California",
    tags: ["coffee", "developer", "weekend", "coding"],
    imageUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_4",
    creator: "user_marcus",
    likes: ["user_alex", "user_sarah"],
  },
  {
    $id: "post_5",
    $createdAt: "2026-10-30T16:20:00.000Z",
    $updatedAt: "2026-10-30T16:20:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Emerald waters reflecting glacial heights. A quiet afternoon canoe paddle through Lake Moraine 🛶💚",
    location: "Lake Moraine, Alberta",
    tags: ["canoe", "glaciallake", "wildlife", "wanderlust"],
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_5",
    creator: "user_elena",
    likes: ["user_marcus", "user_sarah", "user_demo"],
  },
  {
    $id: "post_6",
    $createdAt: "2026-10-29T11:00:00.000Z",
    $updatedAt: "2026-10-29T11:00:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Setting up the new creative studio workspace. Clean desk, warm ambient lighting, and ready to create! ✨",
    location: "Seattle, Washington",
    tags: ["workspace", "creative", "desksetup", "minimalist"],
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_6",
    creator: "user_demo",
    likes: ["user_alex", "user_elena"],
  },
  {
    $id: "post_7",
    $createdAt: "2026-10-28T18:00:00.000Z",
    $updatedAt: "2026-10-28T18:00:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Golden sunset kissing the jagged coastline of Highway 1. Pacific coast road trips will forever have my heart 🌅🌊",
    location: "Big Sur, California",
    tags: ["bigsur", "california", "roadtrip", "sunset"],
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_7",
    creator: "user_alex",
    likes: ["user_demo", "user_sarah", "user_elena"],
  },
  {
    $id: "post_8",
    $createdAt: "2026-10-27T09:15:00.000Z",
    $updatedAt: "2026-10-27T09:15:00.000Z",
    $collectionId: "posts",
    $databaseId: "main",
    $permissions: [],
    caption: "Botanical study in gouache and pastel. Bringing outdoor flora into my sketchbook during crisp autumn afternoons 🌿🖌️",
    location: "Kyoto, Japan",
    tags: ["illustration", "art", "gouache", "botanical"],
    imageUrl: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=80",
    imageId: "img_post_8",
    creator: "user_sarah",
    likes: ["user_alex", "user_marcus"],
  },
];

export const INITIAL_MOCK_SAVES: MockSaveDoc[] = [
  {
    $id: "save_demo_1",
    $createdAt: "2026-11-04T08:00:00.000Z",
    $updatedAt: "2026-11-04T08:00:00.000Z",
    $collectionId: "saves",
    $databaseId: "main",
    $permissions: [],
    user: "user_demo",
    post: "post_1",
  },
  {
    $id: "save_demo_2",
    $createdAt: "2026-11-04T09:00:00.000Z",
    $updatedAt: "2026-11-04T09:00:00.000Z",
    $collectionId: "saves",
    $databaseId: "main",
    $permissions: [],
    user: "user_demo",
    post: "post_3",
  },
];
