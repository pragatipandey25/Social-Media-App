import { ID, Query } from "appwrite";

import {
  appwriteConfig,
  account,
  databases,
  storage,
  avatars,
  isAppwriteConfigured,
} from "./config";
import { mockService } from "@/lib/mock/mockService";
import { IUpdatePost, INewPost, INewUser, IUpdateUser } from "@/types";

// ============================================================
// AUTH
// ============================================================

// ============================== SIGN UP
export async function createUserAccount(user: INewUser) {
  if (!isAppwriteConfigured) {
    return mockService.createUserAccount(user);
  }

  try {
    const newAccount = await account.create(
      ID.unique(),
      user.email,
      user.password,
      user.name
    );

    if (!newAccount) throw Error("Could not create account in Appwrite");

    const avatarUrl = avatars.getInitials(user.name);

    const newUser = await saveUserToDB({
      accountId: newAccount.$id,
      name: newAccount.name,
      email: newAccount.email,
      username: user.username,
      imageUrl: avatarUrl,
    });

    return newUser;
  } catch (error) {
    console.error("Appwrite createUserAccount error, falling back to mock:", error);
    return mockService.createUserAccount(user);
  }
}

// ============================== SAVE USER TO DB
export async function saveUserToDB(user: {
  accountId: string;
  email: string;
  name: string;
  imageUrl: URL | string;
  username?: string;
}) {
  try {
    const newUser = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      ID.unique(),
      user
    );

    return newUser;
  } catch (error) {
    console.error(error);
  }
}

// ============================== SIGN IN
export async function signInAccount(user: { email: string; password: string }) {
  if (!isAppwriteConfigured) {
    return mockService.signInAccount(user);
  }

  try {
    const session = await account.createEmailSession(user.email, user.password);
    return session;
  } catch (error) {
    console.error("Appwrite signInAccount error, falling back to mock:", error);
    return mockService.signInAccount(user);
  }
}

// ============================== GET ACCOUNT
export async function getAccount() {
  if (!isAppwriteConfigured) {
    return mockService.getAccount();
  }

  try {
    const currentAccount = await account.get();
    return currentAccount;
  } catch (error) {
    console.warn("Appwrite getAccount error, checking mock session:", error);
    return mockService.getAccount();
  }
}

// ============================== GET USER
export async function getCurrentUser() {
  if (!isAppwriteConfigured) {
    return mockService.getCurrentUser();
  }

  try {
    const currentAccount = await getAccount();

    if (!currentAccount) throw Error("No active account");

    const currentUser = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      [Query.equal("accountId", currentAccount.$id)]
    );

    if (!currentUser || currentUser.documents.length === 0) {
      throw Error("User document not found");
    }

    return currentUser.documents[0];
  } catch (error) {
    console.warn("Appwrite getCurrentUser error, checking mock:", error);
    return mockService.getCurrentUser();
  }
}

// ============================== SIGN OUT
export async function signOutAccount() {
  if (!isAppwriteConfigured) {
    return mockService.signOutAccount();
  }

  try {
    const session = await account.deleteSession("current");
    mockService.signOutAccount();
    return session;
  } catch (error) {
    console.error(error);
    return mockService.signOutAccount();
  }
}

// ============================================================
// POSTS
// ============================================================

// ============================== CREATE POST
export async function createPost(post: INewPost) {
  if (!isAppwriteConfigured) {
    return mockService.createPost(post);
  }

  try {
    // Upload file to appwrite storage
    const uploadedFile = await uploadFile(post.file[0]);

    if (!uploadedFile) throw Error("File upload failed");

    // Get file url
    const fileUrl = getFilePreview(uploadedFile.$id);
    if (!fileUrl) {
      await deleteFile(uploadedFile.$id);
      throw Error("Could not retrieve file preview");
    }

    // Convert tags into array
    const tags = post.tags?.replace(/ /g, "").split(",") || [];

    // Create post
    const newPost = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      ID.unique(),
      {
        creator: post.userId,
        caption: post.caption,
        imageUrl: fileUrl,
        imageId: uploadedFile.$id,
        location: post.location,
        tags: tags,
      }
    );

    if (!newPost) {
      await deleteFile(uploadedFile.$id);
      throw Error("Post creation in DB failed");
    }

    return newPost;
  } catch (error) {
    console.error("Appwrite createPost error, falling back to mock:", error);
    return mockService.createPost(post);
  }
}

// ============================== UPLOAD FILE
export async function uploadFile(file: File) {
  try {
    const uploadedFile = await storage.createFile(
      appwriteConfig.storageId,
      ID.unique(),
      file
    );

    return uploadedFile;
  } catch (error) {
    console.error(error);
  }
}

// ============================== GET FILE URL
export function getFilePreview(fileId: string) {
  try {
    const fileUrl = storage.getFilePreview(
      appwriteConfig.storageId,
      fileId,
      2000,
      2000,
      "top",
      100
    );

    if (!fileUrl) throw Error;

    return fileUrl;
  } catch (error) {
    console.error(error);
  }
}

// ============================== DELETE FILE
export async function deleteFile(fileId: string) {
  try {
    await storage.deleteFile(appwriteConfig.storageId, fileId);

    return { status: "ok" };
  } catch (error) {
    console.error(error);
  }
}

// ============================== GET POSTS
export async function searchPosts(searchTerm: string) {
  if (!isAppwriteConfigured) {
    return mockService.searchPosts(searchTerm);
  }

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      [Query.search("caption", searchTerm)]
    );

    if (!posts) throw Error;

    return posts;
  } catch (error) {
    console.error("Appwrite searchPosts error, falling back to mock:", error);
    return mockService.searchPosts(searchTerm);
  }
}

export async function getInfinitePosts({ pageParam }: { pageParam: any }) {
  if (!isAppwriteConfigured) {
    return mockService.getInfinitePosts({ pageParam });
  }

  const queries: any[] = [Query.orderDesc("$updatedAt"), Query.limit(9)];

  if (pageParam) {
    queries.push(Query.cursorAfter(pageParam.toString()));
  }

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      queries
    );

    if (!posts) throw Error;

    return posts;
  } catch (error) {
    console.error("Appwrite getInfinitePosts error, falling back to mock:", error);
    return mockService.getInfinitePosts({ pageParam });
  }
}

// ============================== GET POST BY ID
export async function getPostById(postId?: string) {
  if (!postId) return null;

  if (!isAppwriteConfigured) {
    return mockService.getPostById(postId);
  }

  try {
    const post = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      postId
    );

    if (!post) throw Error;

    return post;
  } catch (error) {
    console.error("Appwrite getPostById error, falling back to mock:", error);
    return mockService.getPostById(postId);
  }
}

// ============================== UPDATE POST
export async function updatePost(post: IUpdatePost) {
  if (!isAppwriteConfigured) {
    return mockService.updatePost(post);
  }

  const hasFileToUpdate = post.file.length > 0;

  try {
    let image = {
      imageUrl: post.imageUrl,
      imageId: post.imageId,
    };

    if (hasFileToUpdate) {
      const uploadedFile = await uploadFile(post.file[0]);
      if (!uploadedFile) throw Error;

      const fileUrl = getFilePreview(uploadedFile.$id);
      if (!fileUrl) {
        await deleteFile(uploadedFile.$id);
        throw Error;
      }

      image = { ...image, imageUrl: fileUrl, imageId: uploadedFile.$id };
    }

    const tags = post.tags?.replace(/ /g, "").split(",") || [];

    const updatedPost = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      post.postId,
      {
        caption: post.caption,
        imageUrl: image.imageUrl,
        imageId: image.imageId,
        location: post.location,
        tags: tags,
      }
    );

    if (!updatedPost) {
      if (hasFileToUpdate) {
        await deleteFile(image.imageId);
      }
      throw Error;
    }

    if (hasFileToUpdate) {
      await deleteFile(post.imageId);
    }

    return updatedPost;
  } catch (error) {
    console.error("Appwrite updatePost error, falling back to mock:", error);
    return mockService.updatePost(post);
  }
}

// ============================== DELETE POST
export async function deletePost(postId?: string, imageId?: string) {
  if (!postId) return { status: "Ok" };

  if (!isAppwriteConfigured) {
    return mockService.deletePost(postId);
  }

  try {
    const statusCode = await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      postId
    );

    if (!statusCode) throw Error;

    if (imageId) {
      await deleteFile(imageId);
    }

    return { status: "Ok" };
  } catch (error) {
    console.error("Appwrite deletePost error, falling back to mock:", error);
    return mockService.deletePost(postId);
  }
}

// ============================== LIKE / UNLIKE POST
export async function likePost(postId: string, likesArray: string[]) {
  if (!isAppwriteConfigured) {
    return mockService.likePost(postId, likesArray);
  }

  try {
    const updatedPost = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      postId,
      {
        likes: likesArray,
      }
    );

    if (!updatedPost) throw Error;

    return updatedPost;
  } catch (error) {
    console.error("Appwrite likePost error, falling back to mock:", error);
    return mockService.likePost(postId, likesArray);
  }
}

// ============================== SAVE POST
export async function savePost(userId: string, postId: string) {
  if (!isAppwriteConfigured) {
    return mockService.savePost(userId, postId);
  }

  try {
    const updatedPost = await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.savesCollectionId,
      ID.unique(),
      {
        user: userId,
        post: postId,
      }
    );

    if (!updatedPost) throw Error;

    return updatedPost;
  } catch (error) {
    console.error("Appwrite savePost error, falling back to mock:", error);
    return mockService.savePost(userId, postId);
  }
}

// ============================== DELETE SAVED POST
export async function deleteSavedPost(savedRecordId: string) {
  if (!isAppwriteConfigured) {
    return mockService.deleteSavedPost(savedRecordId);
  }

  try {
    const statusCode = await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.savesCollectionId,
      savedRecordId
    );

    if (!statusCode) throw Error;

    return { status: "Ok" };
  } catch (error) {
    console.error("Appwrite deleteSavedPost error, falling back to mock:", error);
    return mockService.deleteSavedPost(savedRecordId);
  }
}

// ============================== GET USER'S POSTS
export async function getUserPosts(userId?: string) {
  if (!userId) return { documents: [] };

  if (!isAppwriteConfigured) {
    return mockService.getUserPosts(userId);
  }

  try {
    const post = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      [Query.equal("creator", userId), Query.orderDesc("$createdAt")]
    );

    if (!post) throw Error;

    return post;
  } catch (error) {
    console.error("Appwrite getUserPosts error, falling back to mock:", error);
    return mockService.getUserPosts(userId);
  }
}

// ============================== GET RECENT POSTS
export async function getRecentPosts() {
  if (!isAppwriteConfigured) {
    return mockService.getRecentPosts();
  }

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.postCollectionId,
      [Query.orderDesc("$createdAt"), Query.limit(20)]
    );

    if (!posts) throw Error;

    return posts;
  } catch (error) {
    console.error("Appwrite getRecentPosts error, falling back to mock:", error);
    return mockService.getRecentPosts();
  }
}

// ============================================================
// USER
// ============================================================

// ============================== GET USERS
export async function getUsers(limit?: number) {
  if (!isAppwriteConfigured) {
    return mockService.getUsers(limit);
  }

  const queries: any[] = [Query.orderDesc("$createdAt")];

  if (limit) {
    queries.push(Query.limit(limit));
  }

  try {
    const users = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      queries
    );

    if (!users) throw Error;

    return users;
  } catch (error) {
    console.error("Appwrite getUsers error, falling back to mock:", error);
    return mockService.getUsers(limit);
  }
}

// ============================== GET USER BY ID
export async function getUserById(userId: string) {
  if (!userId) return null;

  if (!isAppwriteConfigured) {
    return mockService.getUserById(userId);
  }

  try {
    const user = await databases.getDocument(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      userId
    );

    if (!user) throw Error;

    return user;
  } catch (error) {
    console.error("Appwrite getUserById error, falling back to mock:", error);
    return mockService.getUserById(userId);
  }
}

// ============================== UPDATE USER
export async function updateUser(user: IUpdateUser) {
  if (!isAppwriteConfigured) {
    return mockService.updateUser(user);
  }

  const hasFileToUpdate = user.file.length > 0;
  try {
    let image = {
      imageUrl: user.imageUrl,
      imageId: user.imageId,
    };

    if (hasFileToUpdate) {
      const uploadedFile = await uploadFile(user.file[0]);
      if (!uploadedFile) throw Error;

      const fileUrl = getFilePreview(uploadedFile.$id);
      if (!fileUrl) {
        await deleteFile(uploadedFile.$id);
        throw Error;
      }

      image = { ...image, imageUrl: fileUrl, imageId: uploadedFile.$id };
    }

    const updatedUser = await databases.updateDocument(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      user.userId,
      {
        name: user.name,
        bio: user.bio,
        imageUrl: image.imageUrl,
        imageId: image.imageId,
      }
    );

    if (!updatedUser) {
      if (hasFileToUpdate) {
        await deleteFile(image.imageId);
      }
      throw Error;
    }

    if (user.imageId && hasFileToUpdate) {
      await deleteFile(user.imageId);
    }

    return updatedUser;
  } catch (error) {
    console.error("Appwrite updateUser error, falling back to mock:", error);
    return mockService.updateUser(user);
  }
}
