"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Lock, Check, ChevronRight, Sparkles } from "lucide-react"
import { SKILL_TREES, getSkillTreeProgress, canUnlockSkill, type SkillTree, type SkillNode } from "@/lib/utils/progression-engine"

interface SkillTreeViewProps {
  userSkills: Record<string, number>
  availablePoints: number
  onSkillUpgrade?: (skillId: string) => void
}

export default function SkillTreeView({ userSkills, availablePoints, onSkillUpgrade }: SkillTreeViewProps) {
  const [selectedTree, setSelectedTree] = useState<SkillTree>(SKILL_TREES[0])

  // Apply user's learned skills to the tree
  const treeWithProgress = {
    ...selectedTree,
    skills: selectedTree.skills.map(skill => ({
      ...skill,
      level: userSkills[skill.id] || 0
    }))
  }

  const progress = getSkillTreeProgress(treeWithProgress)

  return (
    <div className="space-y-6">
      {/* Header with available points */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Skill Trees</h2>
          <p className="text-slate-400">Develop your financial competencies</p>
        </div>
        <div className="flex items-center gap-2 bg-violet-600 px-4 py-2 rounded-lg">
          <Sparkles className="w-5 h-5 text-white" />
          <span className="font-bold text-white">{availablePoints} Skill Points</span>
        </div>
      </div>

      {/* Tree Selection Tabs */}
      <div className="flex flex-wrap gap-2">
        {SKILL_TREES.map((tree) => (
          <Button
            key={tree.id}
            variant={selectedTree.id === tree.id ? "default" : "outline"}
            onClick={() => setSelectedTree(tree)}
            className={`${selectedTree.id === tree.id ? `bg-gradient-to-br ${tree.color}` : 'bg-slate-800 border-slate-700'}`}
          >
            <span className="mr-2">{tree.icon}</span>
            {tree.name}
          </Button>
        ))}
      </div>

      {/* Selected Tree Display */}
      <Card className={`bg-gradient-to-br ${selectedTree.color} border-0`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selectedTree.icon}</span>
              <div>
                <CardTitle className="text-white text-xl">{selectedTree.name}</CardTitle>
                <p className="text-white/70 text-sm">{selectedTree.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-bold">{progress.learned}/{progress.total}</p>
              <p className="text-white/70 text-xs">Skills Learned</p>
            </div>
          </div>
          <Progress value={progress.percent} className="mt-4 h-2" />
        </CardHeader>
        <CardContent>
          {/* Skill Nodes */}
          <div className="space-y-4">
            {treeWithProgress.skills.map((skill, idx) => {
              const canUnlock = canUnlockSkill(skill, treeWithProgress.skills)
              const isMaxed = skill.level >= skill.maxLevel
              const isLocked = !canUnlock && skill.level === 0
              
              return (
                <div key={skill.id} className="relative">
                  {/* Connection Line */}
                  {idx > 0 && (
                    <div className="absolute left-6 -top-4 w-0.5 h-4 bg-white/20" />
                  )}
                  
                  <Card className={`${
                    isLocked ? 'bg-black/40 opacity-60' : 
                    isMaxed ? 'bg-white/20 border-emerald-400 border-2' :
                    'bg-black/30'
                  } border-white/20`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Skill Icon */}
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
                          isLocked ? 'bg-slate-700' :
                          isMaxed ? 'bg-emerald-600' :
                          'bg-white/20'
                        }`}>
                          {isLocked ? <Lock className="w-5 h-5 text-slate-500" /> : 
                           isMaxed ? <Check className="w-6 h-6 text-white" /> : 
                           skill.icon}
                        </div>

                        {/* Skill Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-white">{skill.name}</h3>
                            <Badge className="bg-white/20 text-white text-xs">
                              {skill.level}/{skill.maxLevel}
                            </Badge>
                          </div>
                          <p className="text-white/70 text-sm mb-2">{skill.description}</p>
                          
                          {/* Progress Bar */}
                          <div className="mb-2">
                            <Progress 
                              value={(skill.level / skill.maxLevel) * 100} 
                              className="h-1.5" 
                            />
                          </div>

                          {/* Benefits */}
                          <div className="flex flex-wrap gap-1">
                            {skill.benefits.slice(0, 2).map((benefit, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-white/30 text-white/80">
                                {benefit}
                              </Badge>
                            ))}
                          </div>

                          {/* Prerequisites */}
                          {skill.prerequisites.length > 0 && isLocked && (
                            <p className="text-xs text-amber-300 mt-2">
                              Requires: {skill.prerequisites.map(p => 
                                treeWithProgress.skills.find(s => s.id === p)?.name
                              ).join(', ')}
                            </p>
                          )}
                        </div>

                        {/* Upgrade Button */}
                        <div>
                          {isMaxed ? (
                            <Badge className="bg-emerald-600 text-white">Mastered</Badge>
                          ) : canUnlock && availablePoints > 0 ? (
                            <Button 
                              size="sm"
                              onClick={() => onSkillUpgrade?.(skill.id)}
                              className="bg-white text-slate-900 hover:bg-white/90"
                            >
                              Upgrade
                              <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                          ) : (
                            <Badge className="bg-slate-700 text-slate-400">
                              {isLocked ? 'Locked' : 'No Points'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
