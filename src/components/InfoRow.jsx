const InfoRow = ({ label, value, valueClassName = '' }) => (
    <div className="flex items-start justify-between">
        <p className="text-sm text-default-500 w-24 pt-0.5 shrink-0">{label}</p>
        <p className={`text-sm text-right flex-1 font-medium ${valueClassName || 'text-foreground'}`}>
            {value || 'N/A'}
        </p>
    </div>
)

export default InfoRow

