'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

type RawScore = {
  english: number
  indonesian: number
  math: number
}

type FuzzyResult = {
  english_category: string
  indonesian_category: string
  math_category: string
}

type Student = {
  id: string
  name: string
  raw_scores: RawScore[]
  fuzzy_results: FuzzyResult[]
}

type CategoryCount = {
  Baik: number
  Sedang: number
  Kurang: number
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([])
  const [open, setOpen] = useState(false)
  // ubah initial value jadi string kosong biar ga 0 di awal
  const [form, setForm] = useState({ name: '', english: '', indonesian: '', math: '' })
  const [editId, setEditId] = useState<string | null>(null)

  const fetchStudents = async () => {
    const res = await fetch('/api/students')
    const data = await res.json()
    setStudents(data)
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleSubmit = async () => {
    // Validasi nama
    if (!form.name.trim()) {
      alert('Nama siswa wajib diisi!')
      return
    }

    // Konversi ke number
    const englishNum = parseInt(form.english, 10)
    const indonesianNum = parseInt(form.indonesian, 10)
    const mathNum = parseInt(form.math, 10)

    // Validasi angka
    if (isNaN(englishNum) || isNaN(indonesianNum) || isNaN(mathNum)) {
      alert('Semua nilai harus diisi angka!')
      return
    }

    if (englishNum < 0 || englishNum > 100 || indonesianNum < 0 || indonesianNum > 100 || mathNum < 0 || mathNum > 100) {
      alert('Nilai harus antara 0 - 100')
      return
    }

    const payload = {
      name: form.name,
      english: englishNum,
      indonesian: indonesianNum,
      math: mathNum
    }

    if (editId) {
      await fetch('/api/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: editId, ...payload })
      })
    } else {
      await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }
    setOpen(false)
    setForm({ name: '', english: '', indonesian: '', math: '' })
    setEditId(null)
    fetchStudents()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/students?id=${id}`, { method: 'DELETE' })
    fetchStudents()
  }

  const handleEdit = (student: Student) => {
    setEditId(student.id)
    setForm({
      name: student.name,
      english: student.raw_scores[0]?.english.toString() || '',
      indonesian: student.raw_scores[0]?.indonesian.toString() || '',
      math: student.raw_scores[0]?.math.toString() || ''
    })
    setOpen(true)
  }

  const getBadgeColor = (cat: string) => {
    if (cat === 'Baik') return 'bg-green-100 text-green-800'
    if (cat === 'Sedang') return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const totalSiswa = students.length

  const kategoriCountInggris: CategoryCount = { Baik: 0, Sedang: 0, Kurang: 0 }
  const kategoriCountIndo: CategoryCount = { Baik: 0, Sedang: 0, Kurang: 0 }
  const kategoriCountMtk: CategoryCount = { Baik: 0, Sedang: 0, Kurang: 0 }

  students.forEach(s => {
    const f = s.fuzzy_results[0]
    if (f) {
      if (f.english_category === 'Baik') kategoriCountInggris.Baik++
      else if (f.english_category === 'Sedang') kategoriCountInggris.Sedang++
      else if (f.english_category === 'Kurang') kategoriCountInggris.Kurang++

      if (f.indonesian_category === 'Baik') kategoriCountIndo.Baik++
      else if (f.indonesian_category === 'Sedang') kategoriCountIndo.Sedang++
      else if (f.indonesian_category === 'Kurang') kategoriCountIndo.Kurang++

      if (f.math_category === 'Baik') kategoriCountMtk.Baik++
      else if (f.math_category === 'Sedang') kategoriCountMtk.Sedang++
      else if (f.math_category === 'Kurang') kategoriCountMtk.Kurang++
    }
  })

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Fuzzy Siswa</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Tambah Siswa</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? 'Edit' : 'Tambah'} Siswa</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Nama</Label>
                <Input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Masukkan nama siswa"
                />
              </div>
              <div>
                <Label>Bahasa Inggris</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={form.english}
                  onChange={e => {
                    const val = e.target.value
                    if (val === '' || /^\d+$/.test(val)) {
                      setForm({ ...form, english: val })
                    }
                  }}
                  placeholder="0-100"
                  className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div>
                <Label>Bahasa Indonesia</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={form.indonesian}
                  onChange={e => {
                    const val = e.target.value
                    if (val === '' || /^\d+$/.test(val)) {
                      setForm({ ...form, indonesian: val })
                    }
                  }}
                  placeholder="0-100"
                  className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div>
                <Label>Matematika</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={form.math}
                  onChange={e => {
                    const val = e.target.value
                    if (val === '' || /^\d+$/.test(val)) {
                      setForm({ ...form, math: val })
                    }
                  }}
                  placeholder="0-100"
                  className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <Button onClick={handleSubmit} className="w-full">Simpan</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabel Data Nilai (Kuantitas) */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Data Nilai (Kuantitas)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Inggris</TableHead>
                <TableHead>Indonesia</TableHead>
                <TableHead>MTK</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s, idx) => (
                <TableRow key={s.id}>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.raw_scores[0]?.english ?? '-'}</TableCell>
                  <TableCell>{s.raw_scores[0]?.indonesian ?? '-'}</TableCell>
                  <TableCell>{s.raw_scores[0]?.math ?? '-'}</TableCell>
                  <TableCell className="space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(s)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(s.id)}>
                      Hapus
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Tabel Hasil Fuzzy (Kualitas) */}
      <Card>
        <CardHeader>
          <CardTitle>🏷️ Hasil Fuzzy (Kualitas)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Inggris</TableHead>
                <TableHead>Indonesia</TableHead>
                <TableHead>MTK</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s, idx) => {
                const f = s.fuzzy_results[0]
                return (
                  <TableRow key={s.id}>
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBadgeColor(f?.english_category || 'Kurang')}`}>
                        {f?.english_category || '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBadgeColor(f?.indonesian_category || 'Kurang')}`}>
                        {f?.indonesian_category || '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBadgeColor(f?.math_category || 'Kurang')}`}>
                        {f?.math_category || '-'}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Laporan Sederhana */}
      <Card className="bg-linear-to-r from-blue-50 to-indigo-50 border shadow-sm">
        <CardHeader>
          <CardTitle>📄 Laporan Sederhana</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <h3 className="font-semibold text-lg">🇬🇧 Inggris</h3>
            <p className="text-green-700">✅ Baik: {kategoriCountInggris.Baik}</p>
            <p className="text-yellow-700">⚠️ Sedang: {kategoriCountInggris.Sedang}</p>
            <p className="text-red-700">❌ Kurang: {kategoriCountInggris.Kurang}</p>
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg">🇮🇩 Indonesia</h3>
            <p className="text-green-700">✅ Baik: {kategoriCountIndo.Baik}</p>
            <p className="text-yellow-700">⚠️ Sedang: {kategoriCountIndo.Sedang}</p>
            <p className="text-red-700">❌ Kurang: {kategoriCountIndo.Kurang}</p>
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg">🧮 Matematika</h3>
            <p className="text-green-700">✅ Baik: {kategoriCountMtk.Baik}</p>
            <p className="text-yellow-700">⚠️ Sedang: {kategoriCountMtk.Sedang}</p>
            <p className="text-red-700">❌ Kurang: {kategoriCountMtk.Kurang}</p>
          </div>
          <div className="md:col-span-3 pt-3 border-t mt-2">
            <p className="text-center font-medium">👥 Total siswa: <span className="text-lg font-bold">{totalSiswa}</span> orang</p>
          </div>
        </CardContent>
      </Card>

      <div className="text-xs text-gray-500 text-center border-t pt-4">
        <p>📏 Standar Nilai:</p>
        <p className="mt-1">✨ Baik &gt; 90 | 🟡 Sedang &gt; 80 | 🔴 Kurang &lt; 80</p>
      </div>
    </main>
  )
}