import { MainLayout } from "@/components/layout/MainLayout";
import { PostCard, PostData } from "@/components/post/PostCard";
import { usePosts } from "@/hooks/usePosts";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";
import { motion } from "framer-motion";
import { TrendingUp, Flame } from "lucide-react";

const Trending = () => {
  const { posts, loading } = usePosts();

  // Sort posts by engagement (likes + comments)
  const trendingPosts = [...posts]
    .sort((a, b) => {
      const engagementA = (a.likes_count || 0) + (a.comments_count || 0);
      const engagementB = (b.likes_count || 0) + (b.comments_count || 0);
      return engagementB - engagementA;
    })
    .slice(0, 20);

  const transformedPosts: PostData[] = trendingPosts.map((post) => ({
    id: post.id,
    type: post.type,
    author: {
      name: post.author?.display_name || post.author?.username || "User",
      avatar: (post.author?.display_name || post.author?.username || "U")
        .charAt(0)
        .toUpperCase(),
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
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Flame className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold gradient-text">
                Trending
              </h1>
              <p className="text-muted-foreground text-sm">
                Postingan paling populer saat ini
              </p>
            </div>
          </div>
        </motion.div>

        {/* Trending Posts */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-muted-foreground py-8">
              Loading...
            </div>
          ) : transformedPosts.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                Belum ada postingan trending
              </p>
            </div>
          ) : (
            transformedPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative"
              >
                {/* Rank Badge */}
                {index < 3 && (
                  <div
                    className={`absolute -left-2 -top-2 z-10 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-lg ${
                      index === 0
                        ? "bg-yellow-500 text-yellow-950"
                        : index === 1
                        ? "bg-gray-300 text-gray-800"
                        : "bg-amber-600 text-amber-950"
                    }`}
                  >
                    #{index + 1}
                  </div>
                )}
                <PostCard post={post} index={index} />
              </motion.div>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Trending;
