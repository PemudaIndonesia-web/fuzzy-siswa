import { supabase } from '@/lib/supabaseClient'
import { NextRequest, NextResponse } from 'next/server'

function fuzzyCategory(score: number): string {
  if (score > 90) return 'Baik'
  if (score > 80) return 'Sedang'
  return 'Kurang'
}

export async function GET() {
  const { data: students, error } = await supabase
    .from('students')
    .select(`
      *,
      raw_scores (english, indonesian, math),
      fuzzy_results (english_category, indonesian_category, math_category)
    `)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('GET error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json(students)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, english, indonesian, math } = body

    console.log('Received data:', { name, english, indonesian, math })

    // Validasi
    if (!name || english === undefined || indonesian === undefined || math === undefined) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 })
    }

    // 1. Insert student
    const { data: student, error: studentError } = await supabase
      .from('students')
      .insert({ name })
      .select()
      .single()

    if (studentError) {
      console.error('Student insert error:', studentError)
      return NextResponse.json({ error: `Student insert: ${studentError.message}` }, { status: 500 })
    }

    console.log('Student created:', student)

    // 2. Insert raw scores
    const { error: rawError } = await supabase
      .from('raw_scores')
      .insert({
        student_id: student.id,
        english,
        indonesian,
        math
      })

    if (rawError) {
      console.error('Raw scores error:', rawError)
      // Rollback: hapus student yang sudah masuk
      await supabase.from('students').delete().eq('id', student.id)
      return NextResponse.json({ error: `Raw scores: ${rawError.message}` }, { status: 500 })
    }

    // 3. Insert fuzzy results
    const { error: fuzzyError } = await supabase
      .from('fuzzy_results')
      .insert({
        student_id: student.id,
        english_category: fuzzyCategory(english),
        indonesian_category: fuzzyCategory(indonesian),
        math_category: fuzzyCategory(math)
      })

    if (fuzzyError) {
      console.error('Fuzzy insert error:', fuzzyError)
      // Rollback
      await supabase.from('raw_scores').delete().eq('student_id', student.id)
      await supabase.from('students').delete().eq('id', student.id)
      return NextResponse.json({ error: `Fuzzy: ${fuzzyError.message}` }, { status: 500 })
    }

    console.log('Success for student:', student.id)
    return NextResponse.json({ success: true, student })
  } catch (err) {
    console.error('POST unexpected error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { student_id, name, english, indonesian, math } = body

    await supabase.from('students').update({ name }).eq('id', student_id)
    await supabase.from('raw_scores').update({ english, indonesian, math }).eq('student_id', student_id)
    await supabase.from('fuzzy_results').update({
      english_category: fuzzyCategory(english),
      indonesian_category: fuzzyCategory(indonesian),
      math_category: fuzzyCategory(math)
    }).eq('student_id', student_id)

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }
  await supabase.from('students').delete().eq('id', id)
  return NextResponse.json({ success: true })
}