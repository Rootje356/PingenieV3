import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import axios from 'axios'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// ----------------------------------
// Environment check
// ----------------------------------

console.log(
  'OpenAI:',
  process.env.OPENAI_API_KEY
    ? 'configured'
    : 'missing'
)

console.log(
  'Unsplash:',
  process.env.UNSPLASH_ACCESS_KEY
    ? 'configured'
    : 'missing'
)

// ----------------------------------
// Test route
// ----------------------------------

app.get('/', (req, res) => {
  res.send('PinGenie AI server is running')
})

// ----------------------------------
// AI: Generate 3 Pinterest variants
// ----------------------------------

app.post('/api/generate', async (req, res) => {
  try {
    const {
      topic,
      audience,
      tone,
      language,
      style,
    } = req.body

    if (!topic || !topic.trim()) {
      return res.status(400).json({
        error: 'Please enter a topic.',
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'OPENAI_API_KEY is missing.',
      })
    }

    const prompt = `
You are an expert Pinterest content strategist and Pinterest SEO copywriter.

Create 3 clearly different Pinterest content variants.

Input:
Topic: ${topic}
Target audience: ${audience || ''}
Tone of voice: ${tone || ''}
Language: ${language || 'English'}
Visual style: ${style || ''}

Return ONLY valid JSON.

Use exactly this structure:

{
  "variants": [
    {
      "title": "Pinterest SEO title",
      "description": "Pinterest SEO description",
      "keywords": [
        "keyword 1",
        "keyword 2",
        "keyword 3",
        "keyword 4",
        "keyword 5"
      ],
      "altText": "Accessible description of the ideal image",
      "cta": "Short CTA",
      "overlayText": "Short headline for the Pin",
      "imageQuery": "Short English image search query"
    },
    {
      "title": "...",
      "description": "...",
      "keywords": ["...", "...", "...", "...", "..."],
      "altText": "...",
      "cta": "...",
      "overlayText": "...",
      "imageQuery": "..."
    },
    {
      "title": "...",
      "description": "...",
      "keywords": ["...", "...", "...", "...", "..."],
      "altText": "...",
      "cta": "...",
      "overlayText": "...",
      "imageQuery": "..."
    }
  ]
}

Rules:
- Write Pinterest content in ${language || 'English'}.
- imageQuery must always be written in English.
- Each imageQuery must be visually distinct from the other 2.
- Do not return the exact same imageQuery twice.
- All 3 variants must be noticeably different.
- Variant 1 should be practical/search-focused.
- Variant 2 should be inspirational.
- Variant 3 should be curiosity-driven.
- Generate exactly 5 keywords per variant.
- Keep overlayText short.
- Keep CTA short.
- Do not keyword stuff.
- Do not use markdown.
- Return JSON only.
`

    console.log(
      'Generating 3 Pinterest variants for:',
      topic
    )

    const openAIResponse = await axios.post(
      'https://api.openai.com/v1/responses',
      {
        model: 'gpt-5-mini',
        input: prompt,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization:
            `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        timeout: 60000,
      }
    )

    const raw = openAIResponse.data

    let outputText = ''

    if (Array.isArray(raw.output)) {
      for (const item of raw.output) {
        if (
          item.type === 'message' &&
          Array.isArray(item.content)
        ) {
          for (const content of item.content) {
            if (
              content.type === 'output_text' &&
              content.text
            ) {
              outputText += content.text
            }
          }
        }
      }
    }

    if (!outputText) {
      return res.status(500).json({
        error: 'AI returned no content.',
      })
    }

    const cleaned = outputText
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim()

    let data

    try {
      data = JSON.parse(cleaned)
    } catch {
      console.error(
        'Invalid AI JSON:',
        cleaned
      )

      return res.status(500).json({
        error: 'AI returned invalid JSON.',
      })
    }

    if (
      !Array.isArray(data.variants) ||
      data.variants.length !== 3
    ) {
      return res.status(500).json({
        error:
          'AI did not return exactly 3 variants.',
      })
    }

    const variants = data.variants.map(
      (variant, index) => ({
        title:
          variant.title || '',

        description:
          variant.description || '',

        keywords:
          Array.isArray(variant.keywords)
            ? variant.keywords.slice(0, 5)
            : [],

        altText:
          variant.altText || '',

        cta:
          variant.cta || '',

        overlayText:
          variant.overlayText || '',

        imageQuery:
          variant.imageQuery ||
          `${topic} ${
            index === 0
              ? 'lifestyle'
              : index === 1
                ? 'inspiration'
                : 'creative'
          }`,
      })
    )

    console.log(
      '3 Pinterest variants generated successfully.'
    )

    console.log(
      'Image queries:',
      variants.map(
        (variant) =>
          variant.imageQuery
      )
    )

    return res.json({
      variants,
    })
  } catch (error) {
    console.error(
      'OPENAI ERROR:',
      error.response?.data ||
        error.message
    )

    return res
      .status(
        error.response?.status ||
          500
      )
      .json({
        error:
          error.response?.data
            ?.error?.message ||
          error.message ||
          'AI generation failed.',
      })
  }
})

// ----------------------------------
// Helper: create numeric hash from seed
// ----------------------------------

const hashSeed = (value = '') => {
  let hash = 0

  for (
    let i = 0;
    i < value.length;
    i++
  ) {
    hash =
      (hash * 31 +
        value.charCodeAt(i)) >>>
      0
  }

  return hash
}

// ----------------------------------
// Unsplash dynamic image search
// ----------------------------------

app.get(
  '/api/image',
  async (req, res) => {
    try {
      const query =
        String(
          req.query.query || ''
        ).trim()

      const seed =
        String(
          req.query.seed ||
            `${Date.now()}-${Math.random()}`
        )

      const requestedIndex =
        Number.parseInt(
          String(
            req.query.index || '0'
          ),
          10
        )

      if (!query) {
        return res.status(400).json({
          error:
            'Image query is required.',
        })
      }

      if (
        !process.env
          .UNSPLASH_ACCESS_KEY
      ) {
        return res.status(500).json({
          error:
            'UNSPLASH_ACCESS_KEY is missing.',
        })
      }

      const seedHash =
        hashSeed(seed)

      const page =
        ((seedHash +
          requestedIndex) %
          5) +
        1

      const perPage = 30

      console.log(
        'Searching Unsplash:',
        {
          query,
          page,
          requestedIndex,
          seed,
        }
      )

      const unsplashResponse =
        await axios.get(
          'https://api.unsplash.com/search/photos',
          {
            params: {
              query,
              page,
              per_page:
                perPage,
              orientation:
                'portrait',
              content_filter:
                'high',
            },

            headers: {
              Authorization:
                `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
              'Accept-Version':
                'v1',
            },

            timeout: 20000,
          }
        )

      const data =
        unsplashResponse.data

      if (
        !Array.isArray(
          data.results
        ) ||
        data.results.length ===
          0
      ) {
        return res.status(404).json({
          error:
            `No image found for "${query}".`,
        })
      }

      const randomPart =
        Math.floor(
          Math.random() *
            data.results.length
        )

      const photoIndex =
        Math.abs(
          seedHash +
            requestedIndex *
              13 +
            randomPart
        ) %
        data.results.length

      const photo =
        data.results[
          photoIndex
        ]

      if (
        !photo?.urls?.regular
      ) {
        return res.status(500).json({
          error:
            'Unsplash returned an invalid image.',
        })
      }

      const cacheBuster =
        encodeURIComponent(
          `${seed}-${requestedIndex}`
        )

      const separator =
        photo.urls.regular.includes(
          '?'
        )
          ? '&'
          : '?'

      const imageUrl =
        `${photo.urls.regular}` +
        `${separator}` +
        `pingenie=${cacheBuster}`

      console.log(
        'Unsplash image selected:',
        {
          query,
          page,
          photoIndex,
          photoId:
            photo.id,
        }
      )

      return res
        .set({
          'Cache-Control':
            'no-store, no-cache, must-revalidate, proxy-revalidate',

          Pragma:
            'no-cache',

          Expires:
            '0',
        })
        .json({
          imageUrl,

          imageAlt:
            photo.alt_description ||
            photo.description ||
            query,

          photoId:
            photo.id,

          photographer:
            photo.user?.name ||
            '',

          photographerUrl:
            photo.user?.links
              ?.html || '',

          unsplashUrl:
            photo.links?.html ||
            '',

          debug: {
            page,
            photoIndex,
          },
        })
    } catch (error) {
      console.error(
        'UNSPLASH ERROR:',
        error.response?.data ||
          error.message
      )

      return res
        .status(
          error.response?.status ||
            500
        )
        .json({
          error:
            error.response?.data
              ?.errors?.[0] ||
            error.message ||
            'Image search failed.',
        })
    }
  }
)

// ----------------------------------
// Unknown API route
// ----------------------------------

app.use('/api', (req, res) => {
  return res.status(404).json({
    error:
      `API route not found: ${req.method} ${req.originalUrl}`,
  })
})

// ----------------------------------
// Start local StackBlitz server
// ----------------------------------

app.listen(
  PORT,
  '0.0.0.0',
  () => {
    console.log(
      `PinGenie server running on port ${PORT}`
    )
  }
)