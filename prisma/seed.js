const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding database...\n');

  // Create sample user if not exists
  let user;
  try {
    user = await prisma.user.findUnique({
      where: { username: 'testuser' }
    });

    if (!user) {
      // User doesn't exist, they need to register via API
      console.log('❌ User "testuser" not found.');
      console.log('Please register first via: POST /api/auth/register');
      console.log('Body: { "username": "testuser", "password": "test123" }\n');
      return;
    }
  } catch (error) {
    console.error('Error checking user:', error);
    return;
  }

  console.log(`✓ Found user: ${user.username}`);

  // Sample tracks
  const sampleTracks = [
    {
      title: "Midnight Drive",
      artist: "Neon Dreams",
      genre: "Synthwave",
      uploaded_by: user.username,
      album_img: "https://via.placeholder.com/400x400.png?text=Midnight+Drive"
    },
    {
      title: "Ocean Echoes",
      artist: "Wave Collective",
      genre: "Ambient",
      uploaded_by: user.username,
      album_img: "https://via.placeholder.com/400x400.png?text=Ocean+Echoes"
    },
    {
      title: "City Lights",
      artist: "Urban Beats",
      genre: "Lo-fi",
      uploaded_by: user.username,
      album_img: "https://via.placeholder.com/400x400.png?text=City+Lights"
    },
    {
      title: "Digital Sunset",
      artist: "Cyber Lounge",
      genre: "Chillwave",
      uploaded_by: user.username,
      album_img: "https://via.placeholder.com/400x400.png?text=Digital+Sunset"
    },
    {
      title: "Tokyo Rain",
      artist: "Neon Tokyo",
      genre: "Lo-fi",
      uploaded_by: user.username,
      album_img: "https://via.placeholder.com/400x400.png?text=Tokyo+Rain"
    }
  ];

  // Create tracks
  for (const trackData of sampleTracks) {
    try {
      // Check if track already exists
      const existing = await prisma.track.findFirst({
        where: {
          title: trackData.title,
          uploaded_by: trackData.uploaded_by
        }
      });

      if (existing) {
        console.log(`⏭️  Skipped "${trackData.title}" (already exists)`);
        continue;
      }

      const track = await prisma.track.create({
        data: trackData
      });

      console.log(`✓ Created track: "${track.title}" by ${track.artist} (${track.genre})`);
    } catch (error) {
      console.error(`❌ Failed to create "${trackData.title}":`, error.message);
    }
  }

  console.log('\n✅ Seeding complete!\n');
}

seed()
  .catch((error) => {
    console.error('Seeding error:', error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
