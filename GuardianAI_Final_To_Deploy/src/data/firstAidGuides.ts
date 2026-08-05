import { FirstAidGuideItem } from '../types';

export const FIRST_AID_GUIDES: FirstAidGuideItem[] = [
  {
    id: 'road-accident',
    title: 'Road / Vehicle Accident',
    category: 'Trauma',
    iconName: 'Car',
    description: 'Immediate action steps to take if you witness or are involved in a traffic accident.',
    steps: [
      {
        title: 'Ensure your safety',
        description: 'Check for oncoming traffic, fire, or hazards before approaching the scene. Park your vehicle safely and turn on hazard lights.'
      },
      {
        title: 'Check for response',
        description: 'Ask the victims if they are okay, talk to them to check consciousness. Do NOT shake them.'
      },
      {
        title: 'Check for bleeding and breathing',
        description: 'Identify any heavy external bleeding and apply direct pressure. Observe if the victim is breathing normally.'
      },
      {
        title: 'Call for help',
        description: 'Immediately dial emergency services. Send an SOS alert with your location details.'
      }
    ],
    warning: 'Do not move the injured person unless there is an immediate threat of fire, explosion, or sinking, to avoid causing spinal damage.'
  },
  {
    id: 'heart-attack',
    title: 'Heart Attack / Cardiac Arrest',
    category: 'Cardiovascular',
    iconName: 'Heart',
    description: 'Critical steps for a person experiencing chest pain or sudden collapse (cardiac arrest).',
    steps: [
      {
        title: 'Recognize signs',
        description: 'Look for chest tightness, pain radiating to the left arm/jaw, shortness of breath, sweating, or sudden unconsciousness.'
      },
      {
        title: 'Call Emergency Services',
        description: 'Immediately call for an ambulance. Get an Automated External Defibrillator (AED) if available.'
      },
      {
        title: 'Start CPR if unresponsive',
        description: 'If the person is not breathing or only gasping, place hands on the center of the chest and push hard and fast (100-120 compressions per minute).'
      },
      {
        title: 'Administer Aspirin',
        description: 'If the person is conscious, does not have an allergy, and it is available, have them chew and swallow an adult aspirin (325mg).'
      }
    ],
    warning: 'Do not leave the person alone. Do not wait to see if symptoms pass; act immediately!'
  },
  {
    id: 'severe-bleeding',
    title: 'Severe Bleeding',
    category: 'Trauma',
    iconName: 'Droplet',
    description: 'How to control heavy bleeding from wounds or cuts to prevent shock.',
    steps: [
      {
        title: 'Apply Direct Pressure',
        description: 'Use a sterile bandage, clean cloth, or your gloved hand to press firmly on the wound.'
      },
      {
        title: 'Elevate the limb',
        description: 'If possible, raise the bleeding limb above the level of the heart to reduce blood flow.'
      },
      {
        title: 'Apply a bandage',
        description: 'Wrap the wound tightly with a bandage. If blood leaks through, do not remove it; add more layers on top.'
      },
      {
        title: 'Use a Tourniquet if needed',
        description: 'For severe, life-threatening limb bleeding that direct pressure cannot stop, apply a tourniquet 2-3 inches above the wound.'
      }
    ],
    warning: 'Do not wash a severe, deeply bleeding wound, and do not remove embedded foreign objects.'
  },
  {
    id: 'choking',
    title: 'Choking (Heimlich Maneuver)',
    category: 'Respiratory',
    iconName: 'Wind',
    description: 'Relieving a blocked airway for a conscious adult or child who is choking.',
    steps: [
      {
        title: 'Encourage coughing',
        description: 'If the person can speak or cough forcefully, encourage them to keep coughing to clear the blockage.'
      },
      {
        title: 'Give 5 back blows',
        description: 'If they cannot breathe, lean them forward and give 5 sharp blows between the shoulder blades with the heel of your hand.'
      },
      {
        title: 'Give 5 abdominal thrusts',
        description: 'Stand behind them, wrap your arms around their waist, place a fist just above their navel, and pull inward and upward quickly (Heimlich Maneuver).'
      },
      {
        title: 'Alternate and monitor',
        description: 'Repeat 5 blows and 5 thrusts until the object is expelled or the person becomes unconscious (if unconscious, start CPR).'
      }
    ],
    warning: 'Do not perform abdominal thrusts on infants (under 1 year). For infants, use alternate back blows and chest thrusts.'
  },
  {
    id: 'burns',
    title: 'Burns (Thermal / Chemical)',
    category: 'Environmental',
    iconName: 'Flame',
    description: 'First aid treatment for minor and severe skin burns.',
    steps: [
      {
        title: 'Cool the burn',
        description: 'Hold the burned area under cool (not cold) running water for 10 to 15 minutes.'
      },
      {
        title: 'Remove tight items',
        description: 'Gently remove rings, bracelets, or clothing from the burned area before swelling starts.'
      },
      {
        title: 'Apply clean cover',
        description: 'Cover the burn loosely with a sterile, non-stick bandage or clean cloth. Avoid linty materials.'
      },
      {
        title: 'Manage pain',
        description: 'Take over-the-counter pain relievers like ibuprofen if needed. Do not pop any blisters.'
      }
    ],
    warning: 'Do not apply butter, oil, ice, or toothpaste to a burn; this can trap heat and cause infections.'
  },
  {
    id: 'heat-stroke',
    title: 'Heat Stroke / Heat Exhaustion',
    category: 'Environmental',
    iconName: 'Sun',
    description: 'Cooling down a victim of extreme heat exposure and hyperthermia.',
    steps: [
      {
        title: 'Move to a cool area',
        description: 'Get the person out of the sun and into an air-conditioned room or a shady spot immediately.'
      },
      {
        title: 'Cool the body rapidly',
        description: 'Apply cool, damp cloths to their skin, spray them with water, or put them in a cool bath. Put ice packs on the neck, armpits, and groin.'
      },
      {
        title: 'Rehydrate slowly',
        description: 'If they are conscious, give them small sips of cool water or electrolyte drinks. Avoid caffeine or alcohol.'
      },
      {
        title: 'Monitor vital signs',
        description: 'Check for signs of confusion, rapid heartbeat, or fainting. If they lose consciousness, place in recovery position and call 911.'
      }
    ],
    warning: 'Heat stroke is a medical emergency. If the person has hot, dry skin or altered mental status, call emergency services immediately.'
  }
];
