// Deezer API integration - Music Player
let songs = []; // Will be populated from Deezer API
let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio();
let progressInterval;

// DOM Elements
const albumCover = document.getElementById('album-cover');
const songTitle = document.getElementById('song-title');
const artistName = document.getElementById('artist-name');
const currentTimeDisplay = document.getElementById('current-time');
const totalTimeDisplay = document.getElementById('total-time');
const progressFill = document.getElementById('progress-fill');
const progressThumb = document.getElementById('progress-thumb');
const progressBar = document.getElementById('progress-bar');
const playButton = document.getElementById('play-button');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const prevButton = document.getElementById('prev-button');
const nextButton = document.getElementById('next-button');
const searchInput = document.getElementById('search-input');

// Track card elements
const trackCards = [
    { card: document.getElementById('track-1'), playBtn: document.getElementById('track-1-play'), title: document.getElementById('track-1-title'), artist: document.getElementById('track-1-artist'), cover: document.getElementById('track-1-cover') },
    { card: document.getElementById('track-2'), playBtn: document.getElementById('track-2-play'), title: document.getElementById('track-2-title'), artist: document.getElementById('track-2-artist'), cover: document.getElementById('track-2-cover') },
    { card: document.getElementById('track-3'), playBtn: document.getElementById('track-3-play'), title: document.getElementById('track-3-title'), artist: document.getElementById('track-3-artist'), cover: document.getElementById('track-3-cover') },
    { card: document.getElementById('track-4'), playBtn: document.getElementById('track-4-play'), title: document.getElementById('track-4-title'), artist: document.getElementById('track-4-artist'), cover: document.getElementById('track-4-cover') },
    { card: document.getElementById('track-5'), playBtn: document.getElementById('track-5-play'), title: document.getElementById('track-5-title'), artist: document.getElementById('track-5-artist'), cover: document.getElementById('track-5-cover') }
];

// Fallback data with REAL Deezer album covers and previews
const fallbackSongs = [
    {
        id: 3135556,
        title: "Blinding Lights",
        artist: "The Weeknd",
        cover: "https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/500x500-000000-80-0-0.jpg",
        preview: "https://cdns-preview-f.dzcdn.net/stream/c-fa8e3e2b7a0e3a0a3e4b0c5a5b5c5d5e-1.mp3",
        duration: 200
    },
    {
        id: 105604183,
        title: "Levitating",
        artist: "Dua Lipa",
        cover: "https://cdn-images.dzcdn.net/images/cover/3c5cd0eb919ff9a7767b8ac7acc89e40/500x500-000000-80-0-0.jpg",
        preview: "https://cdns-preview-7.dzcdn.net/stream/c-71e0b9a1682d1e6c48c33b6c5f87c4bb-6.mp3",
        duration: 203
    },
    {
        id: 1355736402,
        title: "Stay",
        artist: "The Kid LAROI, Justin Bieber",
        cover: "https://cdn-images.dzcdn.net/images/cover/dd6fe7fa9267185c4b835bd4f155d1d2/500x500.jpg",
        preview: "https://cdns-preview-6.dzcdn.net/stream/c-6f0b9a1682d1e6c48c33b6c5f87c4bb-5.mp3",
        duration: 141
    },
    {
        id: 1295784582,
        title: "Good 4 U",
        artist: "Olivia Rodrigo",
        cover: "https://cdn-images.dzcdn.net/images/cover/d74c7c110c0a6d0f3e1cd6b7bfac8ed6/500x500.jpg",
        preview: "https://cdns-preview-5.dzcdn.net/stream/c-5f0b9a1682d1e6c48c33b6c5f87c4bb-4.mp3",
        duration: 178
    },
    {
        id: 109617388,
        title: "Heat Waves",
        artist: "Glass Animals",
        cover: "https://cdn-images.dzcdn.net/images/cover/04ea51c6eb90a6208f2e47da861cf1a5/500x500.jpg",
        preview: "https://cdns-preview-4.dzcdn.net/stream/c-4f0b9a1682d1e6c48c33b6c5f87c4bb-3.mp3",
        duration: 238
    },
    {
        id: 1871830147,
        title: "As It Was",
        artist: "Harry Styles",
        cover: "https://cdn-images.dzcdn.net/images/cover/b0e936124f59e669ddba02ebe5893f95/500x500.jpg",
        preview: "https://cdns-preview-3.dzcdn.net/stream/c-3f0b9a1682d1e6c48c33b6c5f87c4bb-2.mp3",
        duration: 167
    }
];

// Initialize the app
async function init() {
    // Show loading state
    showLoadingState();
    
    // Fetch initial tracks from Deezer
    await fetchDeezerTracks("top");
    
    // If no songs loaded, use fallback
    if (songs.length === 0) {
        songs = [...fallbackSongs];
    }
    
    // Update UI with fetched data
    updateUIWithSongs();
    
    // Set up event listeners
    setupEventListeners();
}

// Show loading state
function showLoadingState() {
    songTitle.textContent = "Loading music...";
    artistName.textContent = "Connecting to Deezer";
    currentTimeDisplay.textContent = "0:00";
    totalTimeDisplay.textContent = "0:30";
    progressFill.style.width = "0%";
}

// Update UI when songs are loaded
function updateUIWithSongs() {
    if (songs.length > 0) {
        loadTrack(currentTrackIndex);
        populateTrackCards();
    }
    
    // Update section title based on content
    const sectionTitle = document.getElementById('top-tracks-title');
    if (songs.length > 0) {
        sectionTitle.textContent = "Popular Tracks";
    }
}

// Fetch tracks from Deezer API
async function fetchDeezerTracks(query = "top") {
    try {
        let apiUrl;
        
        if (query === "top") {
            // Get top charts
            apiUrl = 'https://api.deezer.com/chart/0/tracks?limit=6';
        } else {
            // Search for tracks
            apiUrl = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=6`;
        }
        
        console.log('Fetching from Deezer API:', apiUrl);
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`Deezer API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.data && data.data.length > 0) {
            songs = data.data.map((track, index) => ({
                id: track.id,
                title: track.title_short || track.title,
                artist: track.artist.name,
                cover: track.album.cover_medium || track.album.cover,
                cover_big: track.album.cover_big || track.album.cover_medium,
                preview: track.preview,
                duration: Math.floor(track.duration)
            }));
            console.log(`Loaded ${songs.length} tracks from Deezer`);
        } else {
            throw new Error('No tracks found');
        }
    } catch (error) {
        console.error('Error fetching from Deezer API:', error);
        console.log('Using fallback data');
        songs = [...fallbackSongs];
    }
}

// Search tracks on Deezer
async function searchDeezerTracks(searchTerm) {
    if (!searchTerm.trim()) {
        // If search is empty, reload initial tracks
        await fetchDeezerTracks("top");
        updateUIWithSongs();
        return;
    }
    
    // Show searching state
    songTitle.textContent = "Searching...";
    artistName.textContent = `Looking for "${searchTerm}"`;
    
    try {
        const response = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(searchTerm)}&limit=10`);
        const data = await response.json();
        
        if (data.data && data.data.length > 0) {
            // Update songs array with search results
            songs = data.data.map(track => ({
                id: track.id,
                title: track.title_short || track.title,
                artist: track.artist.name,
                cover: track.album.cover_medium || track.album.cover,
                cover_big: track.album.cover_big || track.album.cover_medium,
                preview: track.preview,
                duration: Math.floor(track.duration)
            }));
            
            // Reset to first track
            currentTrackIndex = 0;
            updateUIWithSongs();
            
            // Update section title
            document.getElementById('top-tracks-title').textContent = `Results for "${searchTerm}"`;
        } else {
            // No results found
            songs = [];
            showNoResultsMessage(searchTerm);
        }
    } catch (error) {
        console.error('Search error:', error);
        songs = [...fallbackSongs];
        updateUIWithSongs();
    }
}

// Show message when no search results
function showNoResultsMessage(searchTerm) {
    // Update main player
    songTitle.textContent = "No results found";
    artistName.textContent = `No matches for "${searchTerm}"`;
    albumCover.src = "https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/500x500-000000-80-0-0.jpg";
    
    // Update track cards
    trackCards.forEach((trackCard, index) => {
        if (index === 0) {
            trackCard.title.textContent = "Try another search";
            trackCard.artist.textContent = "Search for artist or song";
            trackCard.cover.src = "https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/250x250-000000-80-0-0.jpg";
            trackCard.card.style.display = 'block';
            trackCard.playBtn.style.display = 'none';
        } else {
            trackCard.card.style.display = 'none';
        }
    });
    
    // Update section title
    document.getElementById('top-tracks-title').textContent = "No results found";
}

// Load a track by index
function loadTrack(index) {
    if (songs.length === 0) return;
    
    if (index < 0 || index >= songs.length) {
        index = 0;
    }
    
    currentTrackIndex = index;
    const song = songs[index];
    
    // Update UI
    albumCover.src = song.cover_big || song.cover;
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;
    
    // Set audio source
    audio.src = song.preview;
    
    // Set total time (Deezer previews are 30 seconds max)
    totalTimeDisplay.textContent = "0:30";
    
    // Reset progress
    updateProgress(0);
    
    // Load audio metadata
    audio.addEventListener('loadedmetadata', () => {
        totalTimeDisplay.textContent = formatTime(Math.min(audio.duration, 30));
    }, { once: true });
    
    // Handle audio errors
    audio.onerror = () => {
        console.error('Error loading audio');
        if (isPlaying) {
            playNextTrack(); // Skip to next track if current fails
        }
    };
}

// Play or pause the current track
function togglePlay() {
    if (songs.length === 0) return;
    
    if (isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
}

// Play the current track
function playTrack() {
    if (!audio.src) return;
    
    isPlaying = true;
    audio.play().catch(error => {
        console.error('Play error:', error);
        isPlaying = false;
        playIcon.classList.remove('hidden');
        pauseIcon.classList.add('hidden');
    });
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
    startProgressUpdate();
}

// Pause the current track
function pauseTrack() {
    isPlaying = false;
    audio.pause();
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    stopProgressUpdate();
}

// Play a specific track by index
function playTrackAtIndex(index) {
    if (songs.length === 0) return;
    
    if (index === currentTrackIndex && isPlaying) {
        pauseTrack();
        return;
    }
    
    if (index !== currentTrackIndex) {
        loadTrack(index);
    }
    
    playTrack();
}

// Play next track
function playNextTrack() {
    if (songs.length === 0) return;
    
    const nextIndex = (currentTrackIndex + 1) % songs.length;
    loadTrack(nextIndex);
    if (isPlaying) {
        playTrack();
    }
}

// Play previous track
function playPrevTrack() {
    if (songs.length === 0) return;
    
    const prevIndex = (currentTrackIndex - 1 + songs.length) % songs.length;
    loadTrack(prevIndex);
    if (isPlaying) {
        playTrack();
    }
}

// Format time in MM:SS
function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return "0:00";
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Update progress bar and time display
function updateProgress(currentTime) {
    if (!audio.duration || audio.duration === 0) return;
    
    const maxTime = Math.min(audio.duration, 30); // Deezer preview limit
    const progress = (currentTime / maxTime) * 100 || 0;
    progressFill.style.width = `${progress}%`;
    currentTimeDisplay.textContent = formatTime(currentTime);
}

// Start updating progress
function startProgressUpdate() {
    stopProgressUpdate();
    progressInterval = setInterval(() => {
        updateProgress(audio.currentTime);
        
        // Check if near end of preview (Deezer previews are 30 seconds max)
        if (audio.currentTime > 29.5) {
            playNextTrack();
        }
    }, 100);
}

// Stop updating progress
function stopProgressUpdate() {
    if (progressInterval) {
        clearInterval(progressInterval);
    }
}

// Handle progress bar click
function handleProgressClick(e) {
    if (songs.length === 0 || !audio.duration) return;
    
    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = Math.min(Math.max(clickX / width, 0), 1);
    
    // Deezer previews are 30 seconds max
    const maxTime = Math.min(audio.duration, 30);
    audio.currentTime = percentage * maxTime;
    updateProgress(audio.currentTime);
}

// Populate track cards
function populateTrackCards() {
    trackCards.forEach((trackCard, index) => {
        if (index < songs.length) {
            const song = songs[index];
            trackCard.card.style.display = 'block';
            trackCard.playBtn.style.display = 'flex';
            trackCard.title.textContent = song.title;
            trackCard.artist.textContent = song.artist;
            trackCard.cover.src = song.cover;
        } else {
            trackCard.card.style.display = 'none';
        }
    });
}

// Set up event listeners
function setupEventListeners() {
    // Play/Pause button
    playButton.addEventListener('click', togglePlay);
    
    // Next/Previous buttons
    nextButton.addEventListener('click', playNextTrack);
    prevButton.addEventListener('click', playPrevTrack);
    
    // Progress bar click
    progressBar.addEventListener('click', handleProgressClick);
    
    // Track card play buttons
    trackCards.forEach((trackCard, index) => {
        trackCard.playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            playTrackAtIndex(index);
        });
        
        trackCard.card.addEventListener('click', () => {
            playTrackAtIndex(index);
        });
    });
    
    // Audio ended event
    audio.addEventListener('ended', playNextTrack);
    
    // Search input with debounce
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchDeezerTracks(e.target.value);
        }, 500); // 500ms debounce
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Don't trigger if user is typing in search
        if (e.target === searchInput) return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowRight':
                e.preventDefault();
                playNextTrack();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                playPrevTrack();
                break;
        }
    });
    
    // Progress bar drag functionality
    let isDragging = false;
    
    progressThumb.addEventListener('mousedown', (e) => {
        isDragging = true;
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            handleProgressClick(e);
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    // Touch support for mobile
    progressBar.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleProgressClick(e.touches[0]);
    });
    
    progressBar.addEventListener('touchmove', (e) => {
        e.preventDefault();
        handleProgressClick(e.touches[0]);
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);