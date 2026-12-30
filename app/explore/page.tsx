import type { Metadata } from "next";
import MovieListClient from "@/components/movie/movie-list-client";
import {
  getCachedCategories,
  getCachedCountries,
  getCachedFilteredMovies,
} from "@/lib/data";

type ExploreProps = {
  searchParams: Promise<{
    index?: string | number;
    category?: string;
    topic?: string;
    typeList?: string;
    typelist?: string;
    sortField?: string;
    sortType?: string;
    sortLang?: string;
    country?: string;
    year?: string;
    limit?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Danh Mục Phim HD Vietsub | Hi Phim",
  description:
    "Khám phá kho phim bộ, phim lẻ chiếu rạp, anime, theo thể loại, quốc gia và năm phát hành trên Hi Phim.",
};

export default async function ExploreFilteredPage({ searchParams }: ExploreProps) {
  const params = await searchParams;
  const index = Number(params.index) || 1;
  const category = params.category;
  const topic = params.topic;
  const typeList = params.typeList || params.typelist;

  const [categories, countries, filterData] = await Promise.all([
    getCachedCategories().catch(() => []),
    getCachedCountries().catch(() => []),
    getCachedFilteredMovies({
      typeList,
      category,
      topic,
      country: params.country,
      year: params.year,
      page: index,
      sortField: params.sortField,
      sortType: params.sortType,
      sortLang: params.sortLang,
      limit: Number(params.limit) || 20,
    }),
  ]);

  return (
    <div className="w-full px-3.5 sm:px-6 lg:px-6 xl:px-8 pb-20 pt-16 sm:pt-20">
      <MovieListClient
        index={index}
        category={category}
        topic={topic}
        typeList={typeList}
        categories={categories as any[]}
        countries={countries as any[]}
        initialMovies={filterData.items}
        initialPageInfo={filterData.pagination}
      />
    </div>
  );
}
