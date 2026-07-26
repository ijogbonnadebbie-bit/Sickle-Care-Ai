import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchCommunityDataFromSupabase,
  saveCommunityPostToSupabase,
  saveCommunityGroupToSupabase,
  saveCommunityEventToSupabase,
  saveVolunteerToSupabase,
  saveBloodCampaignToSupabase,
  saveNGOToSupabase,
} from '../lib/supabaseService';
import type { CommunityPost, CommunityGroup, CommunityEvent, VolunteerOpportunity, BloodDonationCampaign, NGODirectoryEntry, MentorMatch } from '../types';
import {
  Users,
  MessageSquare,
  Heart,
  Droplets,
  Plus,
  MapPin,
  Building2,
  UserCheck,
  Sparkles,
  ShieldCheck,
  CalendarDays,
  HandHeart,
  BookMarked,
  Search,
  BellRing,
  Activity,
} from 'lucide-react';

const defaultGroups: CommunityGroup[] = [
  { id: 'g1', name: 'Lagos Caregiver Circle', description: 'Support and practical help for caregivers', category: 'Caregiver', membersCount: 84, isOpen: true, location: 'Lagos' },
  { id: 'g2', name: 'Youth Peer Support', description: 'Space for teenagers and young adults to share, learn, and connect', category: 'Youth', membersCount: 112, isOpen: true, location: 'Abuja' },
  { id: 'g3', name: 'Parent Support Network', description: 'Parent-led guidance and shared experiences', category: 'Parent', membersCount: 67, isOpen: false, location: 'Port Harcourt' },
];

const defaultEvents: CommunityEvent[] = [
  { id: 'e1', title: 'World Sickle Cell Day Webinar', type: 'Webinar', date: '2026-08-19', location: 'Online', attendeesCount: 220, description: 'A moderated discussion with clinicians and patient advocates.' },
  { id: 'e2', title: 'Blood Donation Drive', type: 'Blood Donation Drive', date: '2026-08-02', location: 'Lagos University Teaching Hospital', attendeesCount: 96, description: 'Community blood drive with donor education and follow-up support.' },
];

const defaultVolunteers: VolunteerOpportunity[] = [
  { id: 'v1', title: 'Community Outreach Volunteer', skills: ['Communication', 'Events'], availability: 'Weekends', location: 'Lagos', hoursRequired: 3, description: 'Support awareness campaigns and welcome attendees.' },
  { id: 'v2', title: 'Peer Support Buddy', skills: ['Listening', 'Mentoring'], availability: 'Flexible', location: 'Online', hoursRequired: 2, description: 'Support new members with empathy and practical information.' },
];

const defaultCampaigns: BloodDonationCampaign[] = [
  { id: 'c1', title: 'Urgent O+ Donor Appeal', location: 'Lagos', bloodGroupNeeded: 'O+', volunteersNeeded: 6, description: 'Short-notice support for patients in need of compatible blood.' },
];

const defaultNGOs: NGODirectoryEntry[] = [
  { id: 'n1', name: 'Sickle Cell Foundation Nigeria', category: 'Foundation', services: ['Advocacy', 'Awareness'], coverageArea: 'Nigeria', contact: 'info@sicklecellfoundation.org' },
];

const defaultMentors: MentorMatch[] = [
  { id: 'm1', name: 'Kemi A.', role: 'Experienced Patient Mentor', expertise: 'Education and self-management', availability: 'This week' },
];

export const CommunityPlatformModule: React.FC = () => {
  const { communityPosts, addCommunityPost, userProfile } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>(communityPosts);
  const [groups, setGroups] = useState<CommunityGroup[]>(defaultGroups);
  const [events, setEvents] = useState<CommunityEvent[]>(defaultEvents);
  const [volunteers, setVolunteers] = useState<VolunteerOpportunity[]>(defaultVolunteers);
  const [campaigns, setCampaigns] = useState<BloodDonationCampaign[]>(defaultCampaigns);
  const [ngos, setNgos] = useState<NGODirectoryEntry[]>(defaultNGOs);
  const [mentors, setMentors] = useState<MentorMatch[]>(defaultMentors);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState<CommunityPost['category']>('General Discussion');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'groups' | 'events' | 'volunteer' | 'donation' | 'ngo'>('feed');

  useEffect(() => {
    const loadRemote = async () => {
      const remote = await fetchCommunityDataFromSupabase();
      if (!remote) return;
      if (remote.posts?.length) setPosts(remote.posts);
      if (remote.groups?.length) setGroups(remote.groups);
      if (remote.events?.length) setEvents(remote.events);
      if (remote.volunteers?.length) setVolunteers(remote.volunteers);
      if (remote.campaigns?.length) setCampaigns(remote.campaigns);
      if (remote.ngos?.length) setNgos(remote.ngos);
      if (remote.mentors?.length) setMentors(remote.mentors);
    };
    void loadRemote();
  }, []);

  const filteredPosts = useMemo(() => posts.filter((post) => {
    const q = searchQuery.toLowerCase();
    return !q || post.title.toLowerCase().includes(q) || post.content.toLowerCase().includes(q) || (post.tags || []).join(' ').toLowerCase().includes(q);
  }), [posts, searchQuery]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle || !postContent) return;
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorName: userProfile.name,
      authorRole: userProfile.role === 'patient' ? 'Sickle Cell Warrior' : userProfile.role === 'caregiver' ? 'Caregiver' : 'Community Member',
      authorGenotype: userProfile.genotype,
      timestamp: new Date().toISOString(),
      title: postTitle,
      content: postContent,
      category: postCategory,
      likesCount: 0,
      commentsCount: 0,
      location: userProfile.location,
      visibility: 'public',
      isFeatured: false,
      tags: ['community', 'support'],
      createdAt: new Date().toISOString(),
      isVerified: false,
    };
    setPosts((prev) => [newPost, ...prev]);
    await saveCommunityPostToSupabase(newPost);
    setPostTitle('');
    setPostContent('');
    setShowPostModal(false);
    addCommunityPost(newPost);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-950 via-slate-900 to-emerald-950 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.3em] text-sky-200"><Users className="h-4 w-4" /> Community & Peer Support</div>
            <h2 className="mt-2 text-2xl font-black">A safe, moderated platform for SCD families, peers, professionals, and advocates</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">Private by design, respectful by default, and built for peer support, volunteerism, blood donation, and trusted community connection in Nigeria.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['feed','groups','events','volunteer','donation','ngo'].map((item) => (
              <button key={item} onClick={() => setActiveTab(item as any)} className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-wide ${activeTab === item ? 'bg-white text-slate-900' : 'bg-white/15 text-white'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Community Feed', value: `${posts.length}`, icon: <MessageSquare className="h-4 w-4 text-sky-600" /> },
          { label: 'Support Groups', value: `${groups.length}`, icon: <Users className="h-4 w-4 text-emerald-600" /> },
          { label: 'Upcoming Events', value: `${events.length}`, icon: <CalendarDays className="h-4 w-4 text-violet-600" /> },
          { label: 'Volunteer Opportunities', value: `${volunteers.length}`, icon: <HandHeart className="h-4 w-4 text-amber-600" /> },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
              {card.icon}
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search posts, groups, events, NGOs, mentors" className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm dark:border-slate-600 dark:bg-slate-900" />
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={() => setShowPostModal(!showPostModal)} className="rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white">Create a community post</button>
      </div>

      {showPostModal && (
        <form onSubmit={handleCreatePost} className="rounded-2xl border border-slate-200 bg-sky-50 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">Share with the community</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Title</label>
              <input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Category</label>
              <select value={postCategory} onChange={(e) => setPostCategory(e.target.value as CommunityPost['category'])} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900">
                <option value="General Discussion">General Discussion</option>
                <option value="Success Story">Success Story</option>
                <option value="Support Group">Support Group</option>
                <option value="Blood Donation">Blood Donation</option>
                <option value="Event">Event</option>
              </select>
            </div>
          </div>
          <div className="mt-3">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Message</label>
            <textarea value={postContent} onChange={(e) => setPostContent(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900" />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setShowPostModal(false)} className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Cancel</button>
            <button type="submit" className="rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white">Publish</button>
          </div>
        </form>
      )}

      {activeTab === 'feed' && (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <div key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-black text-sky-700 dark:bg-sky-950 dark:text-sky-300">{post.authorName[0]}</div>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">{post.authorName}</p>
                      <p className="text-[11px] text-slate-500">{post.authorRole} • {post.timestamp}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.isVerified && <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">Verified</span>}
                    <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] font-bold text-sky-700">{post.category}</span>
                  </div>
                </div>
                <h3 className="mt-4 text-sm font-black text-slate-900 dark:text-white">{post.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{post.content}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(post.tags || []).map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">#{tag}</span>)}
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-slate-500">
                  <button className="flex items-center gap-1"><Heart className="h-4 w-4 text-rose-500" /> {post.likesCount}</button>
                  <button className="flex items-center gap-1"><MessageSquare className="h-4 w-4" /> {post.commentsCount}</button>
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {post.location || 'Community'}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Sparkles className="h-4 w-4 text-violet-600" /> AI community highlights</div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Your community activity suggests threads on hydration, medication support, and caregiver coping are trending. The best next step is to join a local support group or follow the latest blood drive appeal.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Community standards</div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">We encourage privacy, respectful discussion, and verified health guidance. Medical diagnosis is never provided here; instead, we connect users with trusted professionals and safe support networks.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'groups' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => <div key={group.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div className="flex items-center justify-between"><h3 className="text-sm font-black text-slate-900 dark:text-white">{group.name}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{group.category}</span></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{group.description}</p><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>{group.membersCount} members</span><span>{group.location}</span></div></div>)}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => <div key={event.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div className="flex items-center justify-between"><h3 className="text-sm font-black text-slate-900 dark:text-white">{event.title}</h3><span className="rounded-full bg-violet-100 px-2 py-1 text-[10px] font-bold text-violet-700">{event.type}</span></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{event.description}</p><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>{event.date}</span><span>{event.attendeesCount} attending</span></div></div>)}
        </div>
      )}

      {activeTab === 'volunteer' && (
        <div className="grid gap-4 md:grid-cols-2">
          {volunteers.map((volunteer) => <div key={volunteer.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><h3 className="text-sm font-black text-slate-900 dark:text-white">{volunteer.title}</h3><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{volunteer.description}</p><div className="mt-4 flex flex-wrap gap-2">{volunteer.skills.map((skill) => <span key={skill} className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">{skill}</span>)}</div><div className="mt-4 text-xs text-slate-500">{volunteer.availability} • {volunteer.location} • {volunteer.hoursRequired} hrs</div></div>)}
        </div>
      )}

      {activeTab === 'donation' && (
        <div className="grid gap-4 md:grid-cols-2">
          {campaigns.map((campaign) => <div key={campaign.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><h3 className="text-sm font-black text-slate-900 dark:text-white">{campaign.title}</h3><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{campaign.description}</p><div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>{campaign.bloodGroupNeeded}</span><span>{campaign.volunteersNeeded} volunteers needed</span></div></div>)}
        </div>
      )}

      {activeTab === 'ngo' && (
        <div className="grid gap-4 md:grid-cols-2">
          {ngos.map((ngo) => <div key={ngo.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div className="flex items-center gap-2"><Building2 className="h-4 w-4 text-sky-600" /><h3 className="text-sm font-black text-slate-900 dark:text-white">{ngo.name}</h3></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{ngo.coverageArea}</p><div className="mt-3 flex flex-wrap gap-2">{ngo.services.map((service) => <span key={service} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{service}</span>)}</div><p className="mt-3 text-xs text-slate-500">{ngo.contact}</p></div>)}
        </div>
      )}
    </div>
  );
};
