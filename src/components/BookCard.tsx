import React from 'react';
import Link from 'next/link';
import { Book } from '@/types/database';
import { BookOpen, Clock, Tag, Star } from 'lucide-react';

interface BookCardProps {
  book: Book;
}

const BookCard: React.FC<BookCardProps> = ({ book }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="p-6">
        <div className="flex gap-4 mb-4">
          <Link href={`/books/${book.slug}`} className="relative w-16 h-24 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shadow-sm flex-shrink-0 group">
            {book.coverImageUrl ? (
              <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-indigo-50">
                <BookOpen className="w-6 h-6 text-indigo-200" />
              </div>
            )}
          </Link>
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <Link href={`/books/${book.slug}`}>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight mb-1 hover:text-indigo-600 transition-colors line-clamp-2">
                    {book.title}
                  </h3>
                </Link>
              </div>
              <p className="text-slate-500 text-sm line-clamp-1 mb-2">by {book.author}</p>
            </div>
            
            <div className="flex items-center justify-between">
              {book.avgRating ? (
                <div className="flex items-center gap-1 text-amber-500 text-sm font-bold">
                  <Star className="w-4 h-4 fill-amber-500" />
                  {book.avgRating.toFixed(1)}
                </div>
              ) : <div />}
              <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded-full uppercase tracking-wider">
                {book.difficulty}
              </span>
            </div>
          </div>
        </div>

        <p className="text-slate-600 text-sm line-clamp-3 mb-6">
          {book.description}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-2 text-slate-600 text-sm">
            <Clock className="w-4 h-4" />
            <span>{book.readingTime}h read</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 text-sm">
            <BookOpen className="w-4 h-4" />
            <span>{book.pages} pages</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {book.moods.slice(0, 3).map((mood) => (
            <Link 
              key={mood} 
              href={`/moods/${mood.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-[10px] font-bold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md uppercase tracking-tight hover:bg-indigo-100 transition-colors"
            >
              {mood}
            </Link>
          ))}
          {book.moods.length > 3 && (
            <span className="text-[10px] font-bold px-2 py-1 bg-slate-50 text-slate-500 rounded-md uppercase">
              +{book.moods.length - 3}
            </span>
          )}
        </div>
      </div>
      
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
        <Link 
          href={`/books/${book.slug}`}
          className="w-full inline-flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
        >
          Read Insights
        </Link>
      </div>
    </div>
  );
};

export default BookCard;
