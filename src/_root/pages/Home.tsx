import { Models } from "appwrite";
import { Link } from "react-router-dom";

import { Loader, PostCard, UserCard } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useGetRecentPosts, useGetUsers } from "@/lib/react-query/queries";

const Home = () => {
  const {
    data: posts,
    isLoading: isPostLoading,
    isError: isErrorPosts,
  } = useGetRecentPosts();

  const {
    data: creators,
    isLoading: isUserLoading,
    isError: isErrorCreators,
  } = useGetUsers(10);

  return (
    <div className="flex flex-1">
      <div className="home-container">
        <div className="home-posts">
          <h2 className="h3-bold md:h2-bold text-left w-full">Home Feed</h2>

          {isPostLoading && !posts ? (
            <Loader />
          ) : isErrorPosts ? (
            <div className="flex flex-col items-center justify-center p-8 bg-dark-2 rounded-xl text-center">
              <p className="body-medium text-light-2">Could not load posts right now.</p>
            </div>
          ) : posts?.documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-dark-2 rounded-xl text-center gap-4">
              <p className="body-medium text-light-2">No posts yet!</p>
              <Link to="/create-post">
                <Button className="shad-button_primary">Create Your First Post</Button>
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col flex-1 gap-9 w-full">
              {posts?.documents.map((post: Models.Document) => (
                <li key={post.$id} className="flex justify-center w-full">
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="home-creators">
        <h3 className="h3-bold text-light-1">Top Creators</h3>
        {isUserLoading && !creators ? (
          <Loader />
        ) : isErrorCreators ? (
          <p className="text-light-3">Could not load creators</p>
        ) : (
          <ul className="grid 2xl:grid-cols-2 gap-6">
            {creators?.documents.map((creator) => (
              <li key={creator?.$id}>
                <UserCard user={creator} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Home;
