import { getPost, getPosts } from "@/api/blog";
import { getApiError } from "@/api/helpers";
import Loader from "@/components/Loader";
import { constructImagePath } from "@/utils/imagePath";
import { formatDate } from "@/utils/product";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const FALLBACK_IMAGE = "/product.jpeg";

const Detail = () => {
  const router = useRouter();
  const { slug } = router.query;
  const [post, setPost] = useState(null);
  const [otherPosts, setOtherPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return undefined;
    let active = true;
    setLoading(true);

    getPost(slug, "Blog")
      .then((result) => {
        if (active) setPost(result);
      })
      .catch((loadError) => {
        if (active) setError(getApiError(loadError, "Unable to load the post."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    getPosts({ post_type: "Blog", page_size: 4 })
      .then((result) => {
        if (!active) return;
        setOtherPosts(
          (result?.items || []).filter(
            (item) => (item.slug || item.name) !== slug,
          ),
        );
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <Loader fullScreen message="Loading post..." />;

  if (error || !post) {
    return (
      <div className="flex !justify-center !items-center !h-screen !bg-gray-50">
        <div className="text-center">
          <h1 className="!text-3xl !font-semibold !text-gray-800">
            Blog post not found.
          </h1>
          <p className="!text-gray-500 !mt-2">{error}</p>
          <Link
            href="/blog"
            className="inline-block mt-4 px-4 py-2 rounded-lg bg-green-600 text-white"
          >
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="!bg-gray-50 !min-h-screen !font-sans">
      <div className="!container !mx-auto !px-4 !py-12 md:!py-16">
        <div className="!text-center !mb-10">
          <h4 className="!text-sm !font-medium !tracking-wider !text-green-700 !uppercase">
            From the Blog
          </h4>
          <h2 className="!text-3xl md:!text-4xl !font-extrabold !text-gray-900 !mt-2 !leading-tight">
            All About Alum Deodorant
          </h2>
        </div>

        <section className="!flex !flex-col lg:!flex-row !gap-10">
          <div className="lg:!w-3/4">
            <div className="!single-blog">
              <div className="!relative !w-full !h-80 md:!h-[480px] !rounded-2xl !overflow-hidden !mb-6">
                <Image
                  src={post.image ? constructImagePath(post.image) : FALLBACK_IMAGE}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 75vw"
                  className="!object-cover"
                />
              </div>
              <div className="!blog-detail-content !px-4 sm:!px-0">
                <h1 className="!text-2xl md:!text-3xl !font-bold !text-gray-900 !leading-tight">
                  {post.title}
                </h1>
                <p className="!text-sm !text-yellow-500 !font-semibold !mt-2">
                  {formatDate(post.published_on)}
                  {post.author ? ` · ${post.author}` : ""}
                  {post.category ? ` · ${post.category}` : ""}
                </p>
                {post.intro && (
                  <p className="!mt-4 !text-gray-700 !text-lg !leading-relaxed">
                    {post.intro}
                  </p>
                )}
                {post.content ? (
                  <div
                    className="prose prose-green !max-w-none !mt-8 !text-gray-700"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                  />
                ) : (
                  post.external_url && (
                    <a
                      href={post.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-6 px-4 py-3 rounded-lg bg-green-600 text-white font-medium"
                    >
                      Read the full story
                    </a>
                  )
                )}
              </div>
            </div>
          </div>
          <div className="lg:!w-1/4 !mt-8 lg:!mt-0">
            <div className="!other-blogs !sticky !top-8">
              <h4 className="!text-xl !font-bold !text-gray-800 !mb-6 !border-b-2 !border-yellow-400 !pb-2">
                Other Blogs
              </h4>
              <ul className="!space-y-6">
                {otherPosts.map((item) => {
                  const itemSlug = item.slug || item.name;
                  return (
                    <li key={item.name} className="!group">
                      <Link
                        href={`/blog/${itemSlug}`}
                        className="!flex !items-start !gap-4 !p-2 !-m-2 !rounded-lg hover:!bg-gray-100 !transition-colors !duration-200"
                      >
                        <div className="!flex-shrink-0 !w-24 !h-16 !rounded-md !overflow-hidden">
                          <Image
                            src={
                              item.image
                                ? constructImagePath(item.image)
                                : FALLBACK_IMAGE
                            }
                            width={96}
                            height={64}
                            className="!w-full !h-full !object-cover !transition-transform !duration-300 group-hover:!scale-105"
                            alt={item.title}
                          />
                        </div>
                        <div>
                          <p className="!text-xs !text-green-500 !font-medium !mb-1">
                            {formatDate(item.published_on)}
                          </p>
                          <h6 className="!text-sm !font-semibold !text-gray-800 group-hover:!text-green-700 !transition-colors !duration-200 !line-clamp-3">
                            {item.title}
                          </h6>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Detail;
