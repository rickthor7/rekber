import { MainLayout } from "@/components/layout/MainLayout";
import { CreatePostBox } from "@/components/post/CreatePostBox";
import { PostCard, PostData } from "@/components/post/PostCard";
import { usePosts } from "@/hooks/usePosts";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

const Index = () => {
  const { posts, loading, refetch } = usePosts();

  const transformedPosts: PostData[] = posts.map((post) => ({
    id: post.id,
    type: post.type,
    author: {
      name: post.author?.display_name || post.author?.username || "User",
      avatar: (post.author?.display_name || post.author?.username || "U").charAt(0).toUpperCase(),
      rating: post.author?.rating || 5.0,
      isVerified: post.author?.is_verified || false,
    },
    content: post.content,
    image: post.image_url || undefined,
    price: post.price,
    item: post.item,
    likes: post.likes_count,
    comments: post.comments_count,
    shares: post.shares_count,
    createdAt: formatDistanceToNow(new Date(post.created_at), {
      addSuffix: true,
      locale: id,
    }),
    isLiked: post.isLiked,
  }));

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Create Post */}
        <CreatePostBox onPostCreated={refetch} />

        {/* Feed */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-muted-foreground py-8">
              Loading...
            </div>
          ) : transformedPosts.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <p className="text-muted-foreground">
                Belum ada postingan. Jadilah yang pertama!
              </p>
            </div>
          ) : (
            transformedPosts.map((post, index) => (
              <PostCard key={post.id} post={post} index={index} />
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Index;
