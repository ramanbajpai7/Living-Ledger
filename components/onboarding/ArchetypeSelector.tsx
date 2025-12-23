"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ARCHETYPE_CONFIG } from "@/lib/persona-config"
import type { UserArchetype } from "@/lib/models"

interface ArchetypeSelectorProps {
  onSelect: (archetype: UserArchetype) => void
  onBack: () => void
  selectedArchetype?: UserArchetype
}

export default function ArchetypeSelector({ onSelect, onBack, selectedArchetype }: ArchetypeSelectorProps) {
  const archetypes = Object.entries(ARCHETYPE_CONFIG) as [UserArchetype, typeof ARCHETYPE_CONFIG[UserArchetype]][]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Choose Your Archetype</h2>
        <p className="text-slate-400">Your archetype defines your financial personality and unlocks unique bonuses</p>
      </div>

      {/* Archetype Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {archetypes.map(([key, config]) => (
          <Card
            key={key}
            className={`bg-slate-700 border-2 cursor-pointer transition-all hover:scale-[1.02] ${
              selectedArchetype === key
                ? 'border-violet-500 bg-slate-700/80'
                : 'border-slate-600 hover:border-violet-400'
            }`}
            onClick={() => onSelect(key)}
          >
            <CardContent className="p-6">
              {/* Icon and Name */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl">{config.icon}</span>
                <div>
                  <h3 className="text-xl font-bold text-white">{config.name}</h3>
                  <Badge className="bg-violet-600 text-xs">
                    +1 {config.bonusSkill.replace(/([A-Z])/g, ' $1').trim()}
                  </Badge>
                </div>
              </div>

              {/* Description */}
              <p className="text-slate-300 text-sm mb-4">{config.description}</p>

              {/* Traits */}
              <div className="flex flex-wrap gap-2">
                {config.traits.map((trait) => (
                  <Badge
                    key={trait}
                    variant="outline"
                    className="border-slate-500 text-slate-400 text-xs"
                  >
                    {trait}
                  </Badge>
                ))}
              </div>

              {/* Selected Indicator */}
              {selectedArchetype === key && (
                <div className="absolute top-2 right-2">
                  <div className="w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-slate-600 text-slate-300"
        >
          Back
        </Button>
        <Button
          onClick={() => selectedArchetype && onSelect(selectedArchetype)}
          disabled={!selectedArchetype}
          className="bg-violet-600 hover:bg-violet-700 text-white"
        >
          Continue
        </Button>
      </div>
    </div>
  )
}
