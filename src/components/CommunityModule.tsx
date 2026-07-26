import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  MessageSquare,
  Heart,
  Droplets,
  Plus,
  Share2,
  MapPin,
  Building,
  UserCheck,
} from 'lucide-react';

export const CommunityModule: React.FC = () => {
  const { communityPosts, addCommunityPost, userProfile } = useApp();

  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState<'Story' | 'Question' | 'Blood Donation' | 'Support Group' | 'Event'>('Story');

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle || !postContent) return;
    addCommunityPost({
      authorName: userProfile.name,
      authorRole: userProfile.role === 'patient' ? 'Sickle Cell Warrior' : 'SCD Caregiver / Advocate',
      authorGenotype: userProfile.genotype,
      title: postTitle,
      content: postContent,
      category: postCategory,
      location: userProfile.location,
    });
    setPostTitle('');
    setPostContent('');
    setShowPostModal(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600" /> Warrior Community & Blood Donation Network
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Share inspiring stories, organize blood donor drives, and connect with NGOs across Nigeria.
          </p>
        </div>

        <button
          onClick={() => setShowPostModal(!showPostModal)}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Share Story / Drive
        </button>
      </div>

      {/* New Post Form Modal */}
      {showPostModal && (
        <form onSubmit={handleCreatePost} className="p-5 rounded-2xl bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create Community Post or Donor Drive</h3>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Title</label>
            <input
              type="text"
              required
              placeholder="E.g., Voluntary O+ Blood Donation Drive in Surulere..."
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Category</label>
            <select
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value as any)}
              className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            >
              <option value="Story">Warrior Story</option>
              <option value="Blood Donation">Blood Donation Drive</option>
              <option value="Question">Community Question</option>
              <option value="Support Group">Support Group Event</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Content</label>
            <textarea
              rows={3}
              required
              placeholder="Share details or inspiring words..."
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPostModal(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold">
              Publish Post
            </button>
          </div>
        </form>
      )}

      {/* Community Feed */}
      <div className="space-y-4">
        {communityPosts.map((post) => (
          <div
            key={post.id}
            className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-xs">
                  {post.authorName[0]}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{post.authorName}</p>
                  <p className="text-[10px] text-slate-400">
                    {post.authorRole} • {post.timestamp} {post.location && `• 📍 ${post.location}`}
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  post.category === 'Blood Donation'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                }`}
              >
                {post.category}
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{post.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{post.content}</p>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center gap-4 text-xs text-slate-500 font-semibold">
              <button className="flex items-center gap-1 hover:text-rose-500 cursor-pointer">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> {post.likesCount} Likes
              </button>
              <button className="flex items-center gap-1 hover:text-sky-600 cursor-pointer">
                <MessageSquare className="w-4 h-4" /> {post.commentsCount} Comments
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
