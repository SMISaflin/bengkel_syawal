import { IconType } from "react-icons";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: IconType;
  color: string;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300">

      <div className="p-5">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-sm text-gray-500">
              {title}
            </p>

            <h2 className="mt-2 text-2xl md:text-3xl font-bold text-gray-800">
              {value}
            </h2>

            <p className="mt-2 text-xs text-gray-400">
              {subtitle}
            </p>

          </div>

          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}
          >
            <Icon className="text-white text-2xl" />
          </div>

        </div>

      </div>

      <div className="h-1 bg-gray-100">
        <div className={`h-full ${color}`}></div>
      </div>

    </div>
  );
}