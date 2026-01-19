import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { pool } from '../db.js'

// Schema for row update - all fields optional since it's a PATCH
const updateRowSchema = z.object({
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(50).nullable().optional(),
  company: z.string().max(200).nullable().optional(),
  job_title: z.string().max(150).nullable().optional(),
  department: z.string().max(100).nullable().optional(),
  address: z.string().max(300).nullable().optional(),
  city: z.string().max(100).nullable().optional(),
  state: z.string().max(100).nullable().optional(),
  country: z.string().max(100).nullable().optional(),
  postal_code: z.string().max(20).nullable().optional(),
  status: z.string().max(50).optional(),
  priority: z.string().max(20).optional(),
  source: z.string().max(100).nullable().optional(),
  deal_value: z.number().nullable().optional(),
  last_contact_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
})

export type UpdateRowInput = z.infer<typeof updateRowSchema>

export async function rowsRoutes(fastify: FastifyInstance) {
  // GET /api/rows - fetch all rows
  fastify.get('/api/rows', async (request, reply) => {
    try {
      const result = await pool.query(
        'SELECT * FROM rows ORDER BY id ASC'
      )
      return result.rows
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({ error: 'Failed to fetch rows' })
    }
  })

  // PATCH /api/rows/:id - update a row
  fastify.patch<{ Params: { id: string } }>(
    '/api/rows/:id',
    async (request, reply) => {
      const { id } = request.params
      const rowId = parseInt(id, 10)

      if (isNaN(rowId)) {
        return reply.status(400).send({ error: 'Invalid row ID' })
      }

      // Validate request body with zod
      const parseResult = updateRowSchema.safeParse(request.body)

      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: parseResult.error.issues,
        })
      }

      const updates = parseResult.data

      // Check if there are any fields to update
      const keys = Object.keys(updates).filter(
        (key) => updates[key as keyof UpdateRowInput] !== undefined
      )

      if (keys.length === 0) {
        return reply.status(400).send({ error: 'No fields to update' })
      }

      // Build dynamic UPDATE query
      const setClauses: string[] = []
      const values: unknown[] = []
      let paramIndex = 1

      for (const key of keys) {
        setClauses.push(`${key} = $${paramIndex}`)
        values.push(updates[key as keyof UpdateRowInput])
        paramIndex++
      }

      values.push(rowId)

      const query = `
        UPDATE rows
        SET ${setClauses.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `

      try {
        const result = await pool.query(query, values)

        if (result.rows.length === 0) {
          return reply.status(404).send({ error: 'Row not found' })
        }

        return result.rows[0]
      } catch (error) {
        fastify.log.error(error)
        return reply.status(500).send({ error: 'Failed to update row' })
      }
    }
  )
}
