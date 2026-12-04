import { getPosts } from "@/api/blog";
import { getApiError } from "@/api/helpers";
import Loader from "@/components/Loader";
import { constructImagePath } from "@/utils/imagePath";
import { formatDate } from "@/utils/product";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const FALLBACK_IMAGE = "/product.jpeg";

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    getPosts({ post_type: "Blog", page_size: 12 })
      .then((result) => {
        if (active) setPosts(result?.items || []);
      })
      .catch((loadError) => {
        if (active) setError(getApiError(loadError, "Unable to load posts."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader fullScreen message="Loading posts..." />;

  return (
    <div className="container">
      <div className="row">
        <div className="col">
          <div className="title1 section-t-space">
            <h4>From the Blog</h4>
            <h2 className="title-inner1">All About Alum Deodorant</h2>
          </div>
        </div>
      </div>

      <section className="blog pt-0 ">
        <div className="container">
          {error && (
            <p className="text-center py-10 text-red-600 font-medium">{error}</p>
          )}
          {!error && posts.length === 0 && (
            <p className="text-center py-10 text-gray-500">
              No posts published yet.
            </p>
          )}
          <div className="row">
            {posts?.map((post) => {
              const slug = post.slug || post.name;
              return (
                <div key={post.name} className="col-md-4">
                  <Link href={`/blog/${slug}`} className="blog-box">
                    <div className="classic-effect">
                      <div className="bg-size blur-up lazyloaded">
                        <Image
                          src={
                            post.image
                              ? constructImagePath(post.image)
                              : FALLBACK_IMAGE
                          }
                          width={480}
                          height={620}
                          className="img-fluid blur-up lazyload"
                          alt={post.title}
                        />
                      </div>
                      <span></span>
                    </div>
                  </Link>
                  <div className="blog-details">
                    <h4>{formatDate(post.published_on)}</h4>
                    <Link href={`/blog/${slug}`}>
                      <p>{post.title}</p>
                    </Link>
                    <hr className="style1" />
                    <h6>{post.intro}</h6>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blog;
