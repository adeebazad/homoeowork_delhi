from rest_framework import serializers
from rest_framework.exceptions import PermissionDenied
from django.db import transaction
import re
from .models import PatientRecord, UpdateRequest, PatientRecordAuditLog

class PatientRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    
    class Meta:
        model = PatientRecord
        fields = ('id', 'patient', 'patient_name', 'blood_group', 'allergies',
                 'medical_history', 'current_medications', 'symptoms', 'diagnoses', 'created_at', 'updated_at')
        read_only_fields = ('patient',)
    
    def get_patient_name(self, obj):
        return f"{obj.patient.first_name} {obj.patient.last_name}"

    def _sanitize_input(self, value):
        if not value:
            return value
        # Basic XSS protection: strip out script tags and HTML elements
        sanitized = re.sub(r'<[^>]*?>', '', value)
        return sanitized

    def validate_symptoms(self, value):
        return self._sanitize_input(value)

    def validate_diagnoses(self, value):
        return self._sanitize_input(value)

    def update(self, instance, validated_data):
        request = self.context.get('request')
        user = request.user if request else None

        # RBAC Check: Ensure patients cannot directly modify restricted fields
        if user and user.role == 'PATIENT':
            restricted_fields = {'symptoms', 'diagnoses', 'medical_history'}
            if any(field in validated_data for field in restricted_fields):
                raise PermissionDenied("Patients cannot modify medical history, symptoms, or diagnoses directly.")

        # Identify changed fields for audit logging
        changed_fields = {}
        for attr, value in validated_data.items():
            old_value = getattr(instance, attr)
            if old_value != value:
                changed_fields[attr] = {'old': str(old_value), 'new': str(value)}

        with transaction.atomic():
            instance = super().update(instance, validated_data)
            
            # Create audit logs
            if user and changed_fields:
                for attr, changes in changed_fields.items():
                    PatientRecordAuditLog.objects.create(
                        record=instance,
                        changed_by=user,
                        field_name=attr,
                        old_value=changes['old'],
                        new_value=changes['new']
                    )
        return instance

class UpdateRequestSerializer(serializers.ModelSerializer):
    patient = serializers.PrimaryKeyRelatedField(read_only=True)
    patient_name = serializers.SerializerMethodField()
    
    class Meta:
        model = UpdateRequest
        fields = ('id', 'patient', 'patient_name', 'field_name', 'current_value',
                 'requested_value', 'reason', 'status', 'created_at', 'updated_at')
        read_only_fields = ('status',)
    
    def get_patient_name(self, obj):
        return f"{obj.patient.first_name} {obj.patient.last_name}"
