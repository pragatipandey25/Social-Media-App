import {
  INITIAL_MOCK_USERS,
  INITIAL_MOCK_POSTS,
  INITIAL_MOCK_SAVES,
  MockUserDoc,
  MockPostDoc,
  MockSaveDoc,
} from "./mockData";
import { INewPost, INewUser, IUpdatePost, IUpdateUser } from "@/types";

const USERS_KEY = "SNAPGRAM_USERS";
const POSTS_KEY = "SNAPGRAM_POSTS";
const SAVES_KEY = "SNAPGRAM_SAVES";
const SESSION_KEY = "SNAPGRAM_SESSION";

const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

class MockService {
  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === "undefined") return;

    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_MOCK_USERS));
    }
    if (!localStorage.getItem(POSTS_KEY)) {
      localStorage.setItem(POSTS_KEY, JSON.stringify(INITIAL_MOCK_POSTS));
    }
    if (!localStorage.getItem(SAVES_KEY)) {
      localStorage.setItem(SAVES_KEY, JSON.stringify(INITIAL_MOCK_SAVES));
    }

    // If no session exists yet, initialize with demo user session so the app works out of the box
    if (!localStorage.getItem(SESSION_KEY) && !localStorage.getItem("cookieFallback")) {
      const demoUser = INITIAL_MOCK_USERS[0];
      localStorage.setItem(SESSION_KEY, demoUser.$id);
      localStorage.setItem("cookieFallback", JSON.stringify([demoUser.$id]));
    }
  }

  private loadUsers(): MockUserDoc[] {
    try {
      const data = localStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : [...INITIAL_MOCK_USERS];
    } catch {
      return [...INITIAL_MOCK_USERS];
    }
  }

  private saveUsers(users: MockUserDoc[]) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private loadPosts(): MockPostDoc[] {
    try {
      const data = localStorage.getItem(POSTS_KEY);
      return data ? JSON.parse(data) : [...INITIAL_MOCK_POSTS];
    } catch {
      return [...INITIAL_MOCK_POSTS];
    }
  }

  private savePosts(posts: MockPostDoc[]) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  private loadSaves(): MockSaveDoc[] {
    try {
      const data = localStorage.getItem(SAVES_KEY);
      return data ? JSON.parse(data) : [...INITIAL_MOCK_SAVES];
    } catch {
      return [...INITIAL_MOCK_SAVES];
    }
  }

  private saveSaves(saves: MockSaveDoc[]) {
    localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
  }

  private getSessionUserId(): string | null {
    return localStorage.getItem(SESSION_KEY);
  }

  private populatePost(post: MockPostDoc, usersMap?: Map<string, MockUserDoc>): any {
    const users = usersMap || new Map(this.loadUsers().map((u) => [u.$id, u]));
    const creatorId = typeof post.creator === "string" ? post.creator : post.creator?.$id;
    const creator = users.get(creatorId) || {
      $id: creatorId || "unknown",
      name: "Snapgram User",
      username: "user",
      imageUrl: "/assets/icons/profile-placeholder.svg",
    };

    return {
      ...post,
      creator,
    };
  }

  private populateUser(user: MockUserDoc): any {
    const allPosts = this.loadPosts().map((p) => this.populatePost(p));
    const userPosts = allPosts.filter(
      (p) => (typeof p.creator === "string" ? p.creator : p.creator?.$id) === user.$id
    );

    const allSaves = this.loadSaves();
    const userSaves = allSaves
      .filter((s) => s.user === user.$id)
      .map((s) => {
        const post = allPosts.find((p) => p.$id === (typeof s.post === "string" ? s.post : s.post?.$id));
        return {
          ...s,
          post: post || null,
        };
      })
      .filter((s) => s.post !== null);

    const userLikedPosts = allPosts.filter((p) => {
      const likes = p.likes || [];
      return likes.some((l: any) => (typeof l === "string" ? l : l?.$id) === user.$id);
    });

    return {
      ...user,
      posts: userPosts,
      save: userSaves,
      liked: userLikedPosts,
    };
  }

  // ============================================================
  // AUTH
  // ============================================================

  async createUserAccount(user: INewUser) {
    const users = this.loadUsers();
    const existing = users.find((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (existing) {
      throw new Error("A user with this email already exists.");
    }

    const uniqueId = "user_" + Math.random().toString(36).substring(2, 9);
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.name
    )}&background=877EFF&color=fff&bold=true`;

    const newUser: MockUserDoc = {
      $id: uniqueId,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
      $collectionId: "users",
      $databaseId: "main",
      $permissions: [],
      accountId: "acc_" + uniqueId,
      name: user.name,
      username: user.username,
      email: user.email,
      password: user.password,
      imageUrl: avatarUrl,
      bio: "New to Snapgram! ✨",
      imageId: "img_" + uniqueId,
    };

    users.push(newUser);
    this.saveUsers(users);

    return newUser;
  }

  async signInAccount(credentials: { email: string; password?: string }) {
    const users = this.loadUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === credentials.email.toLowerCase()
    );

    if (!found) {
      throw new Error("Invalid email or password.");
    }

    if (credentials.password && found.password && found.password !== credentials.password) {
      throw new Error("Invalid password.");
    }

    localStorage.setItem(SESSION_KEY, found.$id);
    localStorage.setItem("cookieFallback", JSON.stringify([found.$id]));

    return {
      $id: "session_" + found.$id,
      userId: found.$id,
    };
  }

  async getAccount() {
    const userId = this.getSessionUserId();
    if (!userId) return null;

    const users = this.loadUsers();
    const user = users.find((u) => u.$id === userId);
    if (!user) return null;

    return {
      $id: user.accountId || user.$id,
      name: user.name,
      email: user.email,
    };
  }

  async getCurrentUser() {
    const userId = this.getSessionUserId();
    if (!userId) return null;

    const users = this.loadUsers();
    const user = users.find((u) => u.$id === userId);
    if (!user) return null;

    return this.populateUser(user);
  }

  async signOutAccount() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("cookieFallback");
    return { status: "ok" };
  }

  // ============================================================
  // POSTS
  // ============================================================

  async createPost(post: INewPost) {
    const posts = this.loadPosts();
    let imageUrl = "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80";

    if (post.file && post.file[0]) {
      imageUrl = await fileToDataUrl(post.file[0]);
    }

    const uniqueId = "post_" + Math.random().toString(36).substring(2, 9);
    const tags = post.tags ? post.tags.replace(/ /g, "").split(",").filter(Boolean) : [];

    const newPost: MockPostDoc = {
      $id: uniqueId,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
      $collectionId: "posts",
      $databaseId: "main",
      $permissions: [],
      caption: post.caption,
      imageUrl,
      imageId: "img_" + uniqueId,
      location: post.location || "",
      tags,
      creator: post.userId,
      likes: [],
    };

    posts.unshift(newPost);
    this.savePosts(posts);

    return this.populatePost(newPost);
  }

  async getRecentPosts() {
    const posts = this.loadPosts().map((p) => this.populatePost(p));
    // Sort descending by $createdAt
    posts.sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
    return { documents: posts.slice(0, 20) };
  }

  async getInfinitePosts({ pageParam }: { pageParam?: string | number }) {
    const posts = this.loadPosts().map((p) => this.populatePost(p));
    posts.sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());

    let startIndex = 0;
    if (pageParam) {
      const idx = posts.findIndex((p) => p.$id === String(pageParam));
      if (idx !== -1) {
        startIndex = idx + 1;
      }
    }

    const pagePosts = posts.slice(startIndex, startIndex + 9);
    return {
      documents: pagePosts,
      total: posts.length,
    };
  }

  async getPostById(postId?: string) {
    if (!postId) return null;
    const posts = this.loadPosts();
    const found = posts.find((p) => p.$id === postId);
    if (!found) return null;
    return this.populatePost(found);
  }

  async updatePost(post: IUpdatePost) {
    const posts = this.loadPosts();
    const index = posts.findIndex((p) => p.$id === post.postId);
    if (index === -1) throw new Error("Post not found");

    let imageUrl = post.imageUrl as unknown as string;
    if (post.file && post.file[0]) {
      imageUrl = await fileToDataUrl(post.file[0]);
    }

    const tags = post.tags ? post.tags.replace(/ /g, "").split(",").filter(Boolean) : [];

    posts[index] = {
      ...posts[index],
      caption: post.caption,
      location: post.location || "",
      tags,
      imageUrl: imageUrl || posts[index].imageUrl,
      $updatedAt: new Date().toISOString(),
    };

    this.savePosts(posts);
    return this.populatePost(posts[index]);
  }

  async deletePost(postId?: string) {
    if (!postId) return { status: "Ok" };
    let posts = this.loadPosts();
    posts = posts.filter((p) => p.$id !== postId);
    this.savePosts(posts);

    let saves = this.loadSaves();
    saves = saves.filter((s) => s.post !== postId);
    this.saveSaves(saves);

    return { status: "Ok" };
  }

  async searchPosts(searchTerm: string) {
    const term = searchTerm.toLowerCase().trim();
    const posts = this.loadPosts().map((p) => this.populatePost(p));
    if (!term) return { documents: posts };

    const filtered = posts.filter((p) => {
      const captionMatch = p.caption?.toLowerCase().includes(term);
      const tagMatch = p.tags?.some((t: string) => t.toLowerCase().includes(term));
      const locationMatch = p.location?.toLowerCase().includes(term);
      return captionMatch || tagMatch || locationMatch;
    });

    return { documents: filtered };
  }

  async getUserPosts(userId?: string) {
    if (!userId) return { documents: [] };
    const posts = this.loadPosts()
      .filter((p) => (typeof p.creator === "string" ? p.creator : p.creator?.$id) === userId)
      .map((p) => this.populatePost(p));

    posts.sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
    return { documents: posts };
  }

  async likePost(postId: string, likesArray: string[]) {
    const posts = this.loadPosts();
    const index = posts.findIndex((p) => p.$id === postId);
    if (index === -1) throw new Error("Post not found");

    posts[index].likes = likesArray;
    posts[index].$updatedAt = new Date().toISOString();
    this.savePosts(posts);

    return this.populatePost(posts[index]);
  }

  async savePost(userId: string, postId: string) {
    const saves = this.loadSaves();
    const existing = saves.find((s) => s.user === userId && s.post === postId);
    if (existing) return existing;

    const newSave: MockSaveDoc = {
      $id: "save_" + Math.random().toString(36).substring(2, 9),
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
      $collectionId: "saves",
      $databaseId: "main",
      $permissions: [],
      user: userId,
      post: postId,
    };

    saves.push(newSave);
    this.saveSaves(saves);
    return newSave;
  }

  async deleteSavedPost(savedRecordId: string) {
    let saves = this.loadSaves();
    saves = saves.filter((s) => s.$id !== savedRecordId);
    this.saveSaves(saves);
    return { status: "Ok" };
  }

  // ============================================================
  // USERS
  // ============================================================

  async getUsers(limit?: number) {
    const users = this.loadUsers().map((u) => this.populateUser(u));
    return { documents: limit ? users.slice(0, limit) : users };
  }

  async getUserById(userId: string) {
    const users = this.loadUsers();
    const found = users.find((u) => u.$id === userId);
    if (!found) return null;
    return this.populateUser(found);
  }

  async updateUser(user: IUpdateUser) {
    const users = this.loadUsers();
    const index = users.findIndex((u) => u.$id === user.userId);
    if (index === -1) throw new Error("User not found");

    let imageUrl = user.imageUrl as string;
    if (user.file && user.file[0]) {
      imageUrl = await fileToDataUrl(user.file[0]);
    }

    users[index] = {
      ...users[index],
      name: user.name,
      bio: user.bio,
      imageUrl: imageUrl || users[index].imageUrl,
      $updatedAt: new Date().toISOString(),
    };

    this.saveUsers(users);
    return this.populateUser(users[index]);
  }
}

export const mockService = new MockService();
