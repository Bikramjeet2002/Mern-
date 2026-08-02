import { Link } from 'react-router-dom';
import { useGetCategoriesQuery } from '../features/products/productsApi';
import { Spinner } from '../components/ui/Spinner';

export default function HomePage() {
  const { data: categories, isLoading } = useGetCategoriesQuery();

  return (
    <div className="flex flex-col gap-12">
      <section className="rounded-2xl bg-indigo-600 px-8 py-16 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Custom Merchandise, Made Your Way</h1>
        <p className="mx-auto mt-3 max-w-xl text-indigo-100">
          T-shirts, hoodies, mugs, and more — design it, print it, wear it.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 font-medium text-indigo-600 hover:bg-indigo-50"
        >
          Shop Now
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Shop by Category</h2>
        {isLoading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {categories?.data?.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 text-center font-medium text-slate-700 shadow-sm transition-shadow hover:shadow-md"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
