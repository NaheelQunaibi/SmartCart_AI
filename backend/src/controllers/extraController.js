
const db = require('../config/db');
const OpenAI = require('openai');

const ai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

const MODEL = 'openai/gpt-oss-20b';

// Search real products from the database
async function searchProducts(args = {}) {
  const values = [];
  const conditions = ['p.is_active = TRUE'];

  // Only show products that are in stock when requested
  if (args.in_stock_only !== false) {
    conditions.push('p.stock_quantity > 0');
  }

  // Apply the maximum budget
  if (args.max_price !== null && args.max_price !== undefined) {
    const price = Number(args.max_price);

    if (Number.isFinite(price) && price >= 0) {
      values.push(price);
      conditions.push(`p.price <= $${values.length}`);
    }
  }

  // Apply category only when explicitly provided
  if (args.category && String(args.category).trim()) {
    values.push(`%${String(args.category).trim()}%`);
    conditions.push(`c.name ILIKE $${values.length}`);
  }

  const baseQuery = `
    SELECT
      p.product_id,
      p.name,
      p.description,
      p.price,
      p.stock_quantity,
      p.image_url,
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON c.category_id = p.category_id
  `;

  // First: try matching the requested keywords
  let queryConditions = [...conditions];

  if (args.query && String(args.query).trim()) {
    values.push(`%${String(args.query).trim()}%`);
    const index = values.length;

    queryConditions.push(`
      (
        p.name ILIKE $${index}
        OR p.description ILIKE $${index}
        OR c.name ILIKE $${index}
      )
    `);
  }

  const searchSql = `
    ${baseQuery}
    WHERE ${queryConditions.join(' AND ')}
    ORDER BY p.stock_quantity DESC, p.product_id DESC
    LIMIT 20
  `;

  const searchResult = await db.query(searchSql, values);

  if (searchResult.rows.length > 0) {
    return searchResult.rows;
  }

  // Second: if keywords did not match, return available products
  // while keeping the budget and category restrictions.
  const fallbackSql = `
    ${baseQuery}
    WHERE ${conditions.join(' AND ')}
    ORDER BY p.stock_quantity DESC, p.product_id DESC
    LIMIT 20
  `;

  const fallbackResult = await db.query(
    fallbackSql,
    values.slice(0, values.length - (args.query && String(args.query).trim() ? 1 : 0))
  );

  return fallbackResult.rows;
}

// Get orders belonging to the authenticated customer
async function getMyOrders(userId) {
  const { rows } = await db.query(
    `SELECT
       o.order_id,
       o.order_date,
       o.total_amount,
       o.status,
       s.carrier,
       s.tracking_number,
       s.status AS shipment_status,
       s.ship_date
     FROM orders o
     LEFT JOIN shipments s ON s.order_id = o.order_id
     WHERE o.user_id = $1
     ORDER BY o.order_date DESC
     LIMIT 10`,
    [userId]
  );

  return rows;
}

// Get details of one order and verify ownership
async function getOrderDetails(userId, orderId) {
  const id = Number(orderId);

  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  const { rows } = await db.query(
    `SELECT
       o.order_id,
       o.order_date,
       o.total_amount,
       o.status,
       o.shipment_address,
       s.carrier,
       s.tracking_number,
       s.status AS shipment_status,
       s.ship_date,
       COALESCE(
         json_agg(
           json_build_object(
             'product_name', p.name,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price
           )
         ) FILTER (WHERE oi.item_id IS NOT NULL),
         '[]'
       ) AS items
     FROM orders o
     LEFT JOIN shipments s ON s.order_id = o.order_id
     LEFT JOIN order_items oi ON oi.order_id = o.order_id
     LEFT JOIN products p ON p.product_id = oi.product_id
     WHERE o.user_id = $1 AND o.order_id = $2
     GROUP BY o.order_id, s.shipment_id`,
    [userId, id]
  );

  return rows[0] || null;
}

// AI tools
const tools = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description:
        'Search the real store inventory. Always use this tool for product questions, recommendations, gift ideas, prices and availability. For general needs such as gifts, search broadly using simple keywords. If no exact match exists, the tool returns other available products for you to evaluate.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'Simple product keywords. For broad gift requests, use an empty string to search all available products.'
          },
          category: {
            type: 'string',
            description:
              'Category only when the customer explicitly requests one. Otherwise use an empty string.'
          },
          max_price: {
            type: ['number', 'null'],
            description: 'Maximum budget or null if not specified.'
          },
          in_stock_only: {
            type: 'boolean',
            description: 'Use true to return products currently in stock.'
          }
        },
        required: ['query', 'category', 'max_price', 'in_stock_only']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_my_orders',
      description:
        'Get the authenticated customer orders and shipment information.',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_order_details',
      description:
        'Get details of one order belonging to the authenticated customer.',
      parameters: {
        type: 'object',
        properties: {
          order_id: {
            type: 'integer',
            description: 'The order ID provided by the customer.'
          }
        },
        required: ['order_id']
      }
    }
  }
];

// Execute allowed tools
async function executeTool(name, args, userId) {
  switch (name) {
    case 'search_products':
      return await searchProducts(args);

    case 'get_my_orders':
      return await getMyOrders(userId);

    case 'get_order_details':
      return await getOrderDetails(userId, args.order_id);

    default:
      throw new Error('Unknown assistant tool.');
  }
}

// Review a product
exports.review = async (req, res) => {
  const { rows } = await db.query(
    `INSERT INTO reviews(user_id, product_id, rating, comment)
     SELECT $1, product_id, $3, $4
     FROM products
     WHERE product_id = $2 AND is_active = TRUE
     RETURNING *`,
    [
      req.user.user_id,
      Number(req.params.id),
      Number(req.body.rating),
      req.body.comment || null
    ]
  );

  if (!rows[0]) {
    return res.status(404).json({
      success: false,
      message: 'Product not found.'
    });
  }

  res.status(201).json({
    success: true,
    data: rows[0]
  });
};

// Product recommendations
exports.recommendations = async (req, res) => {
  const { rows } = await db.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.category_id = p.category_id
     WHERE p.is_active = TRUE
       AND p.stock_quantity > 0
     ORDER BY p.stock_quantity DESC, p.product_id DESC
     LIMIT 20`
  );

  res.json({
    success: true,
    data: rows,
    source: 'available-products fallback'
  });
};

// SmartCart AI Chatbot
exports.chat = async (req, res) => {
  try {
    const question = String(req.body.message || '').trim();

    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Message is required.'
      });
    }

    const userId = req.user.user_id;

    const messages = [
      {
        role: 'system',
        content: `
You are SmartCart AI, a helpful shopping assistant.

Reply in the same language as the customer.
You can communicate in Arabic and English.

You help customers:
- Find and recommend products.
- Check real prices and stock.
- Check their own orders.
- Check shipment and tracking information.

PRODUCT RECOMMENDATION RULES:
1. Always call search_products for product questions and recommendations.
2. Understand the customer's needs semantically, not only by exact product keywords.
3. For a gift request, evaluate all returned products and select the most suitable ones.
4. A gift for a child does not necessarily mean a toy. Consider clothing, accessories and other suitable products.
5. If the search returns fallback products, evaluate those products instead of immediately saying no products are available.
6. Recommend only products returned by the database tool.
7. Use the exact product names, prices and stock quantities returned by the tool.
8. Never invent products, prices, stock or product details.
9. If no suitable products exist in the returned results, explain that honestly.

ORDER RULES:
10. For order questions, call get_my_orders or get_order_details.
11. Only access orders belonging to the authenticated customer.
12. Never invent order status, tracking numbers or shipping information.
13. Never invent delivery dates, shipping fees or store policies.

GENERAL RULES:
14. Be friendly, clear and concise.
15. Product prices are in the currency stored by the store.
16. Never expose internal database details or other customers' information.
17. If the customer asks about something unrelated to the store, politely explain your role.
`
      },
      {
        role: 'user',
        content: question
      }
    ];

    const response = await ai.chat.completions.create({
      model: MODEL,
      messages,
      tools,
      tool_choice: 'auto',
      max_completion_tokens: 1200,
      reasoning_effort: 'low',
      include_reasoning: false
    });

    const assistantMessage = response.choices[0].message;
    const matchedProducts = [];

    if (assistantMessage.tool_calls?.length) {
      messages.push(assistantMessage);

      for (const toolCall of assistantMessage.tool_calls) {
        const name = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments || '{}');

        const result = await executeTool(name, args, userId);

        if (name === 'search_products' && Array.isArray(result)) {
          matchedProducts.push(...result);
        }

        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(result)
        });
      }

      const finalResponse = await ai.chat.completions.create({
        model: MODEL,
        messages,
        max_completion_tokens: 1200,
        reasoning_effort: 'low',
        include_reasoning: false
      });

      const answer = finalResponse.choices[0].message.content;

      return res.json({
        success: true,
        data: {
          answer: answer || 'Sorry, I could not generate a response. Please try again.',
          matchedProducts
        }
      });
    }

    return res.json({
      success: true,
      data: {
        answer: assistantMessage.content || 'How can I help you today?',
        matchedProducts
      }
    });

  } catch (error) {
    console.error('SmartCart AI chat error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'The assistant is temporarily unavailable. Please try again.'
    });
  }
};
